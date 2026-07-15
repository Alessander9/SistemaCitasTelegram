import { Controller, Post, UseInterceptors, UploadedFile, UseGuards, Query, BadRequestException } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname } from 'path';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { PrismaService } from '../prisma/prisma.service';
import { ApiTags, ApiConsumes, ApiBody, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import * as fs from 'fs';

const uploadDir = './public/uploads';
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

@ApiTags('Files')
@Controller('files')
export class FilesController {
  constructor(private readonly prisma: PrismaService) {}

  @Post('upload')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Subir un archivo adjunto' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        file: {
          type: 'string',
          format: 'binary',
        },
      },
    },
  })
  @UseInterceptors(
    FileInterceptor('file', {
      storage: diskStorage({
        destination: uploadDir,
        filename: (req, file, callback) => {
          const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
          const ext = extname(file.originalname);
          callback(null, `${file.fieldname}-${uniqueSuffix}${ext}`);
        },
      }),
    }),
  )
  async uploadFile(
    @UploadedFile() file: Express.Multer.File,
    @Query('patientId') patientId?: string,
    @Query('clinicalHistoryId') clinicalHistoryId?: string,
  ) {
    if (!file) {
      throw new BadRequestException('Archivo no suministrado');
    }

    const fileUrl = `http://localhost:3001/uploads/${file.filename}`;

    const newFile = await this.prisma.file.create({
      data: {
        name: file.originalname,
        url: fileUrl,
        mimeType: file.mimetype,
        size: file.size,
        patientId: patientId || undefined,
        clinicalHistoryId: clinicalHistoryId || undefined,
      },
    });

    return newFile;
  }
}
