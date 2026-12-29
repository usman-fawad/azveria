import {
  handleShopifyApiRequest,
  type MinimalIncomingRequest,
  type MinimalServerResponse,
} from '../server/shopifyApi';

export default async function handler(
  req: MinimalIncomingRequest,
  res: MinimalServerResponse
): Promise<void> {
  await handleShopifyApiRequest(req, res);
}
