import 'multer';
import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UploadedFiles,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileFieldsInterceptor } from '@nestjs/platform-express';
import { CreateProjectDto } from './dto/create-project.dto';
import { UpdateProjectDto } from './dto/update-project.dto';
import { ProjectsService } from './projects.service';
import { JwtAuthGuard } from 'src/auth/guards/jwt-auth.guard';

type ProjectFiles = {
  file?: Express.Multer.File[];
  gallery?: Express.Multer.File[];
};

const ProjectUploads = FileFieldsInterceptor([
  { name: 'file', maxCount: 1 },
  { name: 'gallery', maxCount: 12 },
]);

@Controller('projects')
export class ProjectsController {
  constructor(private readonly projectsService: ProjectsService) {}

  @Post()
  @UseGuards(JwtAuthGuard)
  @UseInterceptors(ProjectUploads)
  create(
    @Body() createProjectDto: CreateProjectDto,
    @UploadedFiles() files?: ProjectFiles,
  ) {
    return this.projectsService.create(
      createProjectDto,
      files?.file?.[0],
      files?.gallery,
    );
  }

  @Get()
  findAll(@Query('category') category?: string) {
    return this.projectsService.findAll(category);
  }

  @Get(':id')
  @UseGuards(JwtAuthGuard)
  findOne(@Param('id') id: string) {
    return this.projectsService.findOne(id);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard)
  @UseInterceptors(ProjectUploads)
  update(
    @Param('id') id: string,
    @Body() updateProjectDto: UpdateProjectDto,
    @UploadedFiles() files?: ProjectFiles,
  ) {
    return this.projectsService.update(
      id,
      updateProjectDto,
      files?.file?.[0],
      files?.gallery,
    );
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  remove(@Param('id') id: string) {
    return this.projectsService.remove(id);
  }
}
