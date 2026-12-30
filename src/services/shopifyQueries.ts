export const CATALOG_QUERY = `
  query StorefrontCatalog {
    shop {
      paymentSettings {
        currencyCode
      }
    }
    collections(first: 15) {
      nodes {
        id
        title
        handle
        description
        products(first: 30) {
          nodes {
            id
            handle
          }
        }
      }
    }
    products(first: 30) {
      nodes {
        id
        title
        handle
        productType
        tags
        description
        availableForSale
        featuredImage {
          url
        }
        images(first: 10) {
          nodes {
            url
          }
        }
        options {
          id
          name
          values
        }
        ratingMetafield: metafield(namespace: "reviews", key: "rating") {
          value
        }
        ratingCountMetafield: metafield(namespace: "reviews", key: "rating_count") {
          value
        }
        variants(first: 25) {
          nodes {
            id
            title
            availableForSale
            price {
              amount
              currencyCode
            }
            compareAtPrice {
              amount
              currencyCode
            }
            image {
              url
            }
            selectedOptions {
              name
              value
            }
          }
        }
      }
    }
  }
`;
