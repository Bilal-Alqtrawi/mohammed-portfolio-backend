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

// Existing public assets stay editable until the first gallery save.
// A saved empty array deliberately suppresses the original images.
const originalGalleries: Record<string, string> = {
  '6b33a9ffd2223c54d86da846': 'elegantuniforms',
  '6b33aa01d2223c54d86da847': 'expressfix',
  '6b33aa03d2223c54d86da848': 'zone',
  '6b33aa06d2223c54d86da849': 'faapieces',
  '6b33aa07d2223c54d86da84a': 'ahmedstudio',
};

function withGallery<T extends Project & { _id: unknown }>(project: T): T {
  const slug = originalGalleries[String(project._id)];
  if (!project.gallery && slug) {
    project.gallery = [1, 2, 3, 4].map(
      (i) => '/works/' + slug + '-gallery-' + i + '.png',
    );
  }
  return project;
}

// Each null slot consumes one new upload in multipart order.
function resolveGallery(
  order: string | undefined,
  uploads: Express.Multer.File[],
  existing: string[] = [],
): string[] {
  if (order === undefined)
    return [...existing, ...uploads.map((file) => file.path)];
  let slots: unknown;
  try {
    slots = JSON.parse(order);
  } catch {
    throw new BadRequestException('Invalid gallery order');
  }
  if (!Array.isArray(slots) || slots.length > 12) {
    throw new BadRequestException('Invalid gallery size');
  }
  let next = 0;
  const gallery = slots.map((slot: unknown) => {
    if (slot === null && uploads[next]?.path) return uploads[next++].path;
    if (typeof slot === 'string' && existing.includes(slot)) return slot;
    throw new BadRequestException('Unknown gallery image');
  });
  if (next !== uploads.length || new Set(gallery).size !== gallery.length) {
    throw new BadRequestException('Invalid gallery images');
  }
  return gallery;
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
    uploads: Express.Multer.File[] = [],
  ): Promise<Project> {
    try {
      const parsedTags = parseTags(createProjectDto.tags);

      const imageUrl = file?.path || createProjectDto.image || undefined;

      const { galleryOrder, ...fields } = createProjectDto;
      const projectData = {
        ...fields,
        gallery: resolveGallery(galleryOrder, uploads),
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
    const projects = await this.projectModel.find(filter).lean().exec();
    return projects.map(withGallery);
  }

  async findOne(id: string): Promise<Project> {
    const project = await this.projectModel.findById(id).lean().exec();
    if (!project) {
      throw new NotFoundException(`Project with ID ${id} not found`);
    }
    return withGallery(project);
  }

  async update(
    id: string,
    updateProjectDto: UpdateProjectDto,
    file?: Express.Multer.File,
    uploads: Express.Multer.File[] = [],
  ): Promise<Project> {
    const parsedTags = updateProjectDto.tags
      ? parseTags(updateProjectDto.tags)
      : undefined;

    const { galleryOrder, ...fields } = updateProjectDto;
    const updateData: Record<string, unknown> = {
      ...fields,
      ...(parsedTags !== undefined && { tags: parsedTags }),
    };

    if (galleryOrder !== undefined || uploads.length) {
      const current = await this.findOne(id);
      const gallery = resolveGallery(galleryOrder, uploads, current.gallery);
      if (gallery.length > 12) throw new BadRequestException('Too many images');
      updateData.gallery = gallery;
    }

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

    return withGallery(updatedProject);
  }

  async remove(id: string): Promise<{ message: string }> {
    const result = await this.projectModel.findByIdAndDelete(id).exec();
    if (!result) {
      throw new NotFoundException(`Project with ID ${id} not found`);
    }
    return { message: 'Project deleted successfully' };
  }
}
