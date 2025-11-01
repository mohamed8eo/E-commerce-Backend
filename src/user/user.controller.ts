import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { GetUser } from '../auth/get-user.decorator';
import { User } from './dto/user.model';
import { AuthGuard } from '@nestjs/passport';
import { UpdateProductDto } from './dto/update.dto';
import { UserService } from './user.service';
import { CreateProductDto } from './dto/create.dto';

@UseGuards(AuthGuard('jwt'))
@Controller('user')
export class UserController {
  constructor(private userservice: UserService) {}

  @Get('products')
  async getAllProductsByUserId(@GetUser() user: User) {
    return await this.userservice.getAllProductByUserId(user);
  }
  // Not working correct
  @Get('/:id')
  async getProductById(@Param('id') id: string, @GetUser() user: User) {
    return await this.userservice.getProductById(id, user);
  }

  @Post('product')
  async createProduct(
    @Body() createProductDto: CreateProductDto,
    @GetUser() user: User,
  ): Promise<any> {
    return await this.userservice.createProduct(createProductDto, user);
  }

  @Patch('/:id')
  async updateProduct(
    @Body() updateProductDto: UpdateProductDto,
    @Param('id') id: string,
    @GetUser() user: User,
  ) {
    return await this.userservice.updateProduct(updateProductDto, id, user);
  }

  @Delete('/:id')
  async deletingProduct(@Param('id') id: string, @GetUser() user: User) {
    return await this.userservice.deletingProduct(id, user);
  }
}
