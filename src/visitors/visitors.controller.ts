import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Delete,
  Query,
} from '@nestjs/common';
import { VisitorsService } from './visitors.service';
import { CreateVisitorDto } from './dto/create-visitor.dto';

@Controller('visitors')
export class VisitorsController {
  constructor(private readonly visitorsService: VisitorsService) {}

  @Post()
  create(@Body() createVisitorDto: CreateVisitorDto) {
    return this.visitorsService.create(createVisitorDto);
  }

  @Get()
  findAll() {
    return this.visitorsService.findAll();
  }

  // API المخصص للـ Chart
  @Get('chart')
  getChartData(@Query('days') days?: number) {
    return this.visitorsService.getAnalyticsForChart(days ? Number(days) : 7);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.visitorsService.remove(id);
  }
}
