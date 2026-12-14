import type { PaymentMethod } from "@/types";

export interface PaymentIntentInput {
  orderId: string;
  orderNumber: string;
  amount: number;
  method: PaymentMethod;
  customerEmail: string;
  customerName: string;
}

export interface PaymentIntentResult {
  provider: string;
  externalId: string;
  status: "PENDING";
  instructions: string;
}

/**
 * WhatsApp-first order confirmation (no external payment gateway).
 */
export async function createPaymentIntent(
  input: PaymentIntentInput
): Promise<PaymentIntentResult> {
  const instructionsByMethod: Record<PaymentMethod, string> = {
    WHATSAPP:
      "Pedido registrado! Clique no botão abaixo para enviar o resumo diretamente para o nosso WhatsApp e concluir o atendimento.",
    PIX: "Pedido registrado! Envie o resumo no WhatsApp abaixo para receber nossa chave PIX oficial e concluir seu pedido.",
    CREDIT_CARD:
      "Pedido registrado! Envie o resumo no WhatsApp abaixo para combinar o pagamento via Cartão de Crédito.",
    BOLETO:
      "Pedido registrado! Envie o resumo no WhatsApp abaixo para combinar os detalhes de pagamento e envio.",
  };

  return {
    provider: "WHATSAPP_DIRECT",
    externalId: `JJM-WPP-${input.orderNumber}`,
    status: "PENDING",
    instructions: instructionsByMethod[input.method],
  };
}
