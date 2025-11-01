import { Injectable, NotFoundException } from '@nestjs/common';
import { db } from '../db';
import { products } from '../db/schema';
import { eq } from 'drizzle-orm';

@Injectable()
export class ProductsService {
  async getAllProduct() {
    const allProducts = await db
      .select({
        id: products.id,
        name: products.name,
        description: products.description,
        price: products.price,
      })
      .from(products);

    return {
      Products: allProducts,
    };
  }

  async getProductById(id: string) {
    const productById = await db
      .select()
      .from(products)
      .where(eq(products.id, id));

    if (!productById[0]) {
      throw new NotFoundException('Product Not Found');
    }

    return {
      productById,
    };
  }
}
