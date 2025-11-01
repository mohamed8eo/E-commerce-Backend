import { Injectable, NotFoundException } from '@nestjs/common';
import { db } from '../db';
import { User } from './dto/user.model';
import { and, eq } from 'drizzle-orm';
import { products } from '../db/schema';
import { UpdateProductDto } from './dto/update.dto';
import { CreateProductDto } from './dto/create.dto';

@Injectable()
export class UserService {
  async getAllProductByUserId(user: User) {
    const allProducts = await db
      .select({
        id: products.id,
        name: products.name,
        description: products.description,
        price: products.price,
      })
      .from(products)
      .where(eq(products.userId, user.id));

    return {
      Products: allProducts,
    };
  }

  async getProductById(id: string, user: User) {
    const [existing] = await db
      .select()
      .from(products)
      .where(and(eq(products.id, id), eq(products.userId, user.id)));

    if (!existing) {
      throw new NotFoundException('Product Not Found');
    }

    return {
      message: 'Found Product Successfully',
      Product: existing,
    };
  }

  async createProduct(createProductDto: CreateProductDto, user: User) {
    const { name, description, price } = createProductDto;
    const [newProdcut] = await db
      .insert(products)
      .values({
        name,
        description,
        price,
        userId: user.id,
      })
      .returning();
    return {
      message: 'Product created successfully',
      product: newProdcut,
    };
  }

  async updateProduct(
    updateProductDto: UpdateProductDto,
    id: string,
    user: User,
  ) {
    const existing = await db
      .select()
      .from(products)
      .where(and(eq(products.id, id), eq(products.userId, user.id)));

    if (!existing[0]) {
      throw new NotFoundException('Product Not Found');
    }

    const updateProduct = await db
      .update(products)
      .set({
        ...updateProductDto,
      })
      .where(and(eq(products.id, id), eq(products.userId, user.id)))
      .returning();

    return {
      message: 'Product Updated Successfully',
      product: updateProduct,
    };
  }

  async deletingProduct(id: string, user: User) {
    const existing = await db
      .select()
      .from(products)
      .where(and(eq(products.id, id), eq(products.userId, user.id)));

    if (!existing[0]) {
      throw new NotFoundException('Product Not Found');
    }

    await db
      .delete(products)
      .where(and(eq(products.id, id), eq(products.userId, user.id)));
    return {
      message: 'product deleted Successfully',
    };
  }
}
