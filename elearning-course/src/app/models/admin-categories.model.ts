export interface AdminCategory {
  _id: string;
  name: string;
  description: string;
  status: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface CreateCategory {
  name: string;
  description?: string;
  status?: boolean;
}

export interface UpdateCategory {
  name?: string;
  description?: string;
  status?: boolean;
}

export interface CategoriesPagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface AdminCategoriesResponse {
  result: {
    data: AdminCategory[];
    pagination: CategoriesPagination;
  };
}
