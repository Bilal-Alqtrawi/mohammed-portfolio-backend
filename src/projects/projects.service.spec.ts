import { BadRequestException } from '@nestjs/common';
import { ProjectsService } from './projects.service';

describe('project gallery updates', () => {
  const upload = { path: 'new' } as Express.Multer.File;
  const model = {
    findById: () => ({
      lean: () => ({ exec: () => ({ gallery: ['a', 'b'] }) }),
    }),
    findByIdAndUpdate: (_id: string, data: object) => ({
      lean: () => ({ exec: () => data }),
    }),
  };
  const service = new ProjectsService(model as never);

  it('keeps existing images in the chosen order alongside uploads', async () => {
    const result = await service.update(
      'id',
      {
        galleryOrder: '["b",null,"a"]',
      },
      undefined,
      [upload],
    );
    expect(result).toEqual({ gallery: ['b', 'new', 'a'] });
  });

  it('distinguishes clearing a gallery from an unrelated edit', async () => {
    expect(await service.update('id', { galleryOrder: '[]' })).toEqual({
      gallery: [],
    });
    expect(await service.update('id', { title: 'Title' })).toEqual({
      title: 'Title',
    });
  });

  it.each(['invalid', '["unknown"]', '[null]', '["a","a"]'])(
    'rejects invalid order %s',
    async (galleryOrder) => {
      await expect(service.update('id', { galleryOrder })).rejects.toThrow(
        BadRequestException,
      );
    },
  );
});

describe('original storefronts', () => {
  it('supplies the four original images only until a gallery has been saved', async () => {
    const original = { _id: '6b33aa03d2223c54d86da848' };
    const model = {
      find: () => ({
        lean: () => ({ exec: () => [original, { ...original, gallery: [] }] }),
      }),
    };
    const [legacy, cleared] = await new ProjectsService(
      model as never,
    ).findAll();
    expect(legacy.gallery).toHaveLength(4);
    expect(legacy.gallery[0]).toBe('/works/zone-gallery-1.png');
    expect(cleared.gallery).toEqual([]);
  });
});
