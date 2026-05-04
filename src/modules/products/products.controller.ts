import { Body, Controller, Delete, Get, Param, Patch, Post, Query, UploadedFile, UseGuards, UseInterceptors } from '@nestjs/common';
import { ProductsService } from './products.service';
import { Roles } from 'src/common/decorators/roles.decorator';
import { JwtAuthGuard } from 'src/common/guards/jwt-auth.guard';
import { RolesGuard } from 'src/common/guards/roles.guard';
import { CreateProductDto } from './dto/create-product.dto';
import { Role } from 'src/common/enums/role.enum';
import { UpdateProductDto } from './dto/update-product.dto';
import { FileInterceptor } from '@nestjs/platform-express';
import { UploadsService } from 'src/uploads/uploads.service';
import { imageFileFilter, MAX_FILE_SIZE } from 'src/common/utils/file-upload.util';

@Controller('products')
export class ProductsController {
    constructor(private service: ProductsService, private uploadsService: UploadsService) { }

    @Get()
    findAll(@Query() query: any) {
        return this.service.findAll(query);
    }

    @Get(':id')
    findOne(@Param('id') id: number) {
        return this.service.findOne(id);
    }

    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles(Role.ADMIN)
    @Post()
    create(@Body() dto: CreateProductDto) {
        return this.service.create(dto);
    }

    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles(Role.ADMIN)
    @Patch(':id')
    update(@Param('id') id: number, @Body() dto: UpdateProductDto) {
        return this.service.update(id, dto);
    }

    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles(Role.ADMIN)
    @Delete(':id')
    remove(@Param('id') id: number) {
        return this.service.remove(id);
    }

    @Post('upload')
    @UseInterceptors(FileInterceptor('file'))
    upload(@UploadedFile() file: Express.Multer.File) {
        return this.uploadsService.upload(file, 'products');
    }

    @Post(':id/images')
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles(Role.ADMIN)
    @UseInterceptors(
        FileInterceptor('file', {
            fileFilter: imageFileFilter,
            limits: {
                fileSize: MAX_FILE_SIZE,
            },
        }),
    )
    async uploadProductImage(
        @Param('id') productId: number,
        @UploadedFile() file: Express.Multer.File,
    ) {
        return this.service.addImage(productId, file);
    }

    @Get(':id/images')
    getImages(@Param('id') productId: number) {
        return this.service.getImages(productId);
    }

    @Patch(':id/images/:imageId/main')
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles(Role.ADMIN)
    setMain(
        @Param('id') productId: number,
        @Param('imageId') imageId: number,
    ) {
        return this.service.setMainImage(productId, imageId);
    }

    @Delete('images/:imageId')
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles(Role.ADMIN)
    removeImage(@Param('imageId') imageId: number) {
        return this.service.removeImage(imageId);
    }
}
