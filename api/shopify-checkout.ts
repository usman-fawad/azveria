import {
  handleShopifyCheckoutRequest,
  type MinimalIncomingRequest,
  type MinimalServerResponse,
} from '../server/shopifyCheckout';

export default async function handler(
  req: MinimalIncomingRequest,
  res: MinimalServerResponse
): Promise<void> {
  await handleShopifyCheckoutRequest(req, res);
}
