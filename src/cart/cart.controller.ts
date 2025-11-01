import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  UseGuards,
} from '@nestjs/common';
import { CartService } from './cart.service';
import { GetUser } from '../auth/get-user.decorator';
import { User } from '../user/dto/user.model';
import { AuthGuard } from '@nestjs/passport';
import { AddItemDto } from './dto/addItem.dto';

@UseGuards(AuthGuard('jwt'))
@Controller('cart')
export class CartController {
  constructor(private cartService: CartService) {}

  @Get()
  async getOrCreateCart(@GetUser() user: User) {
    return await this.cartService.getOrCreateCart(user);
  }

  @Post('item')
  async addItem(@Body() addItemDto: AddItemDto, @GetUser() user: User) {
    return await this.cartService.addItem(user, addItemDto);
  }

  @Delete('item/:id')
  async deleteItem(@Param('id') id: string, @GetUser() user: User) {
    return await this.cartService.deleteItem(user, id);
  }
}
