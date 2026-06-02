import { NextRequest, NextResponse } from "next/server";
import { analyzeCallsWithClaude } from "@/lib/claude";

interface CallInput {
  subject: string;
  description: string;
  activity_date: string;
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { calls, customerName } = body as {
      calls: CallInput[];
      customerName: string;
    };

    if (!calls || calls.length === 0) {
      return NextResponse.json(
        { error: "No calls provided for analysis" },
        { status: 400 }
      );
    }

    if (!customerName) {
      return NextResponse.json(
        { error: "Customer name is required" },
        { status: 400 }
      );
    }

    const result = await analyzeCallsWithClaude(calls, customerName);
    return NextResponse.json(result);
  } catch (error) {
    console.error("Analyze error:", error);
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "Failed to analyze calls",
      },
      { status: 500 }
    );
  }
}
