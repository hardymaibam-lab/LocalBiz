import { useEffect, useMemo, useState } from "react";
import type { Business, LocalProduct } from "@/lib/localbiz-data";
import {
  getPrivateMediaUrl,
  listOwnedBusinesses,
  listOwnedProducts,
  toBusiness,
  toProduct,
  type BusinessRow,
  type ProductRow,
} from "@/lib/localbiz-cloud";
import { useLocalBizMember } from "@/lib/localbiz-auth";

export function useVendorData() {
  const { member, loading: memberLoading } = useLocalBizMember();
  const [business, setBusiness] = useState<BusinessRow | null>(null);
  const [products, setProducts] = useState<ProductRow[]>([]);
  const [promotions, setPromotions] = useState<import("@/lib/localbiz-cloud").PromotionRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const refresh = async () => {
    if (!member || !member.roles.includes("vendor")) {
      setBusiness(null);
      setProducts([]);
      setPromotions([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(false);
    try {
      const { listOwnedBusinesses, listOwnedProducts, listOwnedPromotions } = await import("@/lib/localbiz-cloud");
      const rows = await listOwnedBusinesses(member.user.id);
      const selected = rows[0] ?? null;
      setBusiness(selected);
      if (selected) {
        const [productRows, promotionRows] = await Promise.all([
          listOwnedProducts(selected.id),
          listOwnedPromotions(selected.id),
        ]);
        setProducts(productRows);
        setPromotions(promotionRows);
      } else {
        setProducts([]);
        setPromotions([]);
      }
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (memberLoading) return;
    void refresh();
    // refresh is intentionally tied to identity and role changes only.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [member?.user.id, member?.roles.join(","), memberLoading]);

  const businessView = business ? toBusiness(business) : null;
  const productViews = useMemo(() => products.map((product) =>
    toProduct(product, businessView ?? {
      slug: "",
      name: "",
      category: "",
      location: "",
      description: "",
      image: "",
      initial: "",
      accent: "plum",
    }),
  ), [products, businessView]);

  return { member, business, businessView, products, productViews, promotions, loading: loading || memberLoading, error, refresh };
}

export function usePrivateImage(path: string | null | undefined) {
  const [url, setUrl] = useState<string | null>(null);
  useEffect(() => {
    let active = true;
    void getPrivateMediaUrl(path).then((value) => {
      if (active) setUrl(value);
    });
    return () => {
      active = false;
    };
  }, [path]);
  return url;
}