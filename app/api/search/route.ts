import { NextRequest, NextResponse } from "next/server";
import { queryGongCalls } from "@/lib/warehouse";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { customerName } = body as { customerName: string };

    if (!customerName || customerName.trim().length === 0) {
      return NextResponse.json(
        { error: "Customer name is required" },
        { status: 400 }
      );
    }

    const calls = await queryGongCalls(customerName.trim());

    const accountName =
      calls.length > 0
        ? calls[0].top_level_account_name || calls[0].account_name
        : customerName;

    return NextResponse.json({ calls, accountName });
  } catch (error) {
    console.error("Search error:", error);
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Failed to query warehouse",
      },
      { status: 500 }
    );
  }
}
