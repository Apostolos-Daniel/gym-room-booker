import { NextRequest, NextResponse } from "next/server";
import { getBankTransferDetails } from "@/lib/payments";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const reference = searchParams.get("reference");
  const amount = searchParams.get("amount");

  if (!reference || !amount) {
    return NextResponse.json(
      { error: "reference and amount are required" },
      { status: 400 }
    );
  }

  const details = getBankTransferDetails(reference, parseFloat(amount));
  return NextResponse.json(details);
}
