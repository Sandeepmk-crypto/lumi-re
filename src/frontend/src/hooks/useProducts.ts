import type { Product } from "@/data/products";
import { mapBackendProduct } from "@/utils/mapProduct";
import { useQuery } from "@tanstack/react-query";
import { useActor } from "./useActor";

export function useProducts() {
  const { actor } = useActor();

  const query = useQuery<Product[]>({
    queryKey: ["products"],
    queryFn: async () => {
      if (!actor) return [];
      const backendProducts = await actor.getAllProducts();
      return backendProducts.map(mapBackendProduct);
    },
    enabled: !!actor,
    staleTime: 1000 * 60 * 2,
  });

  return {
    products: query.data ?? [],
    isLoading: query.isLoading,
    refetch: query.refetch,
  };
}
