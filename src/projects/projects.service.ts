import 'multer';
import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';

import { CreateProjectDto } from './dto/create-project.dto';
import { UpdateProjectDto } from './dto/update-project.dto';
import { Project, ProjectDocument } from './schemas/project.schema';

function parseTags(tagsInput: unknown): string[] {
  if (!tagsInput) return [];
  if (Array.isArray(tagsInput)) {
    return tagsInput.filter((tag): tag is string => typeof tag === 'string');
  }
  if (typeof tagsInput === 'string') {
    try {
      const parsed: unknown = JSON.parse(tagsInput);
      if (Array.isArray(parsed)) {
        return parsed.filter((tag): tag is string => typeof tag === 'string');
      }
    } catch {
      return [];
    }
  }
  return [];
}

@Injectable()
export class ProjectsService {
  constructor(
    @InjectModel(Project.name)
    private readonly projectModel: Model<ProjectDocument>,
  ) {}

  async create(
    createProjectDto: CreateProjectDto,
    file?: Express.Multer.File,
  ): Promise<Project> {
    try {
      const parsedTags = parseTags(createProjectDto.tags);

      const imageUrl = file?.path || createProjectDto.image || undefined;

      const projectData = {
        ...createProjectDto,
        tags: parsedTags,
        image: imageUrl,
      };

      const createdProject = new this.projectModel(projectData);
      const savedProject = await createdProject.save();

      return savedProject.toObject({
        getters: true,
        virtuals: false,
      }) as Project;
    } catch (err: unknown) {
      const errorMessage =
        err instanceof Error ? err.message : 'فشل في إنشاء المشروع';
      throw new BadRequestException(errorMessage);
    }
  }

  async findAll(category?: string): Promise<Project[]> {
    const filter: Record<string, unknown> = category ? { category } : {};
    return this.projectModel.find(filter).lean().exec();
  }

  async findOne(id: string): Promise<Project> {
    const project = await this.projectModel.findById(id).lean().exec();
    if (!project) {
      throw new NotFoundException(`Project with ID ${id} not found`);
    }
    return project as Project;
  }

  async update(
    id: string,
    updateProjectDto: UpdateProjectDto,
    file?: Express.Multer.File,
  ): Promise<Project> {
    const parsedTags = updateProjectDto.tags
      ? parseTags(updateProjectDto.tags)
      : undefined;

    const updateData: Record<string, unknown> = {
      ...updateProjectDto,
      ...(parsedTags !== undefined && { tags: parsedTags }),
    };

    if (file?.path) {
      updateData.image = file.path;
    }

    const updatedProject = await this.projectModel
      .findByIdAndUpdate(id, updateData, { new: true })
      .lean()
      .exec();

    if (!updatedProject) {
      throw new NotFoundException(`Project with ID ${id} not found`);
    }

    return updatedProject as Project;
  }

  async remove(id: string): Promise<{ message: string }> {
    const result = await this.projectModel.findByIdAndDelete(id).exec();
    if (!result) {
      throw new NotFoundException(`Project with ID ${id} not found`);
    }
    return { message: 'Project deleted successfully' };
  }
}
