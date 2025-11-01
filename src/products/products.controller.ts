import { Body, Controller, Get, Param, UseGuards } from '@nestjs/common';
import { ProductsService } from './products.service';
import { AuthGuard } from '@nestjs/passport';

@UseGuards(AuthGuard('jwt'))
@Controller('products')
export class ProductsController {
  constructor(private productsservice: ProductsService) {}

  @Get()
  async getAllProducts() {
    return this.productsservice.getAllProduct();
  }

  @Get('/:id')
  async getProductById(@Param('id') id: string) {
    return this.productsservice.getProductById(id);
  }
}
