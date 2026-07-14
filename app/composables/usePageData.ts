export const useFlattenedPage = (collectionName: string) => {
    return useAsyncData(collectionName, async () => {
      const data = await queryCollection(collectionName).first();
      if (!data) return null;
      return {
        ...data,
        ...(data.meta || {}) // This automatically flattens everything for you
      };
    });
  };