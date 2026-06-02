export interface GongCall {
  subject: string;
  description: string;
  activity_date: string;
  account_name: string;
  top_level_account_name: string;
  organization_type: string;
  industry: string;
}

interface TrinoResponse {
  id: string;
  nextUri?: string;
  columns?: Array<{ name: string; type: string }>;
  data?: Array<unknown[]>;
  stats?: { state: string };
  error?: { message: string; errorCode: number };
}

async function pollTrino(uri: string, headers: Record<string, string>): Promise<TrinoResponse> {
  const response = await fetch(uri, { headers });
  if (!response.ok) {
    throw new Error(`Trino poll failed: ${response.status} ${response.statusText}`);
  }
  return response.json();
}

export async function queryGongCalls(customerName: string): Promise<GongCall[]> {
  const trinoUrl = process.env.TRINO_URL || "http://localhost:8080";
  const trinoUser = process.env.TRINO_USER || "trino";
  const trinoCatalog = process.env.TRINO_CATALOG || "redshift";

  // Sanitize input to prevent SQL injection via string substitution
  const safeName = customerName.replace(/'/g, "''");

  const sql = `
SELECT
  t.subject,
  t.description,
  CAST(t.activity_date AS VARCHAR) as activity_date,
  a.name as account_name,
  a.top_level_account_name,
  a.organization_type,
  a.industry
FROM redshift.base.base__salesforce__task t
LEFT JOIN redshift.base.base__salesforce__account a ON t.accountid = a.id
WHERE t.task_source__c = 'Gong'
  AND t.description IS NOT NULL
  AND (
    LOWER(a.name) LIKE LOWER(CONCAT('%', '${safeName}', '%'))
    OR LOWER(a.top_level_account_name) LIKE LOWER(CONCAT('%', '${safeName}', '%'))
  )
ORDER BY t.activity_date DESC
LIMIT 20
`.trim();

  const headers: Record<string, string> = {
    "X-Trino-User": trinoUser,
    "X-Trino-Catalog": trinoCatalog,
    "X-Trino-Schema": "base",
    "Content-Type": "text/plain",
  };

  // Initial POST to submit the query
  const initResponse = await fetch(`${trinoUrl}/v1/statement`, {
    method: "POST",
    headers,
    body: sql,
  });

  if (!initResponse.ok) {
    throw new Error(`Trino query submission failed: ${initResponse.status} ${initResponse.statusText}`);
  }

  let result: TrinoResponse = await initResponse.json();

  if (result.error) {
    throw new Error(`Trino error: ${result.error.message}`);
  }

  // Collect all rows across paginated responses
  let columns: Array<{ name: string }> = [];
  const allRows: unknown[][] = [];

  if (result.columns) {
    columns = result.columns;
  }
  if (result.data) {
    allRows.push(...result.data);
  }

  // Poll until finished
  while (result.nextUri) {
    await new Promise((resolve) => setTimeout(resolve, 200));
    result = await pollTrino(result.nextUri, headers);

    if (result.error) {
      throw new Error(`Trino error: ${result.error.message}`);
    }

    if (result.columns && columns.length === 0) {
      columns = result.columns;
    }
    if (result.data) {
      allRows.push(...result.data);
    }
  }

  if (columns.length === 0) {
    return [];
  }

  // Map rows to objects
  const colNames = columns.map((c) => c.name);
  return allRows.map((row) => {
    const obj: Record<string, string> = {};
    colNames.forEach((name, i) => {
      obj[name] = row[i] != null ? String(row[i]) : "";
    });
    return obj as unknown as GongCall;
  });
}
