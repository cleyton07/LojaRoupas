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
  status: "PENDING" | "REQUIRES_ACTION";
  instructions: string;
  checkoutUrl?: string;
}

/**
 * Payment gateway abstraction prepared for future Mercado Pago (or Stripe/Pagar.me)
 * integration. Because no external gateway credentials are configured in this MVP,
 * orders are recorded with PENDING payment status and clear integration hooks.
 */
export async function createPaymentIntent(
  input: PaymentIntentInput
): Promise<PaymentIntentResult> {
  const configuredToken = process.env.MERCADOPAGO_ACCESS_TOKEN;

  if (configuredToken) {
    // Hook point for official Mercado Pago SDK / Preferences API when keys are provided.
    // Example: POST https://api.mercadopago.com/checkout/preferences
  }

  const instructionsByMethod: Record<PaymentMethod, string> = {
    PIX: "Pedido registrado aguardando confirmação via PIX. Integração automática será ativada ao configurar as credenciais do gateway.",
    CREDIT_CARD:
      "Pedido registrado para processamento com Cartão de Crédito. Configure o gateway de pagamento no servidor para captura automática.",
    BOLETO:
      "Pedido registrado para emissão de Boleto Bancário. A compensação será atualizada automaticamente via webhook após configuração do gateway.",
  };

  return {
    provider: configuredToken ? "MERCADO_PAGO" : "MANUAL_PENDING",
    externalId: `SEV7N-PAY-${input.orderNumber}`,
    status: "PENDING",
    instructions: instructionsByMethod[input.method],
  };
}
