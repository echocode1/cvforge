import { Type } from 'class-transformer';
import { IsArray, IsBoolean, IsOptional, IsString, ValidateNested } from 'class-validator';
import type {
  CvBasics,
  CvCertification,
  CvData,
  CvEducation,
  CvLanguage,
  CvProject,
  CvSkillGroup,
  CvWork,
} from '@cvforge/types';

class BasicsDto implements CvBasics {
  @IsString() name: string;
  @IsString() label: string;
  @IsString() email: string;
  @IsString() phone: string;
  @IsString() location: string;
  @IsString() url: string;
  @IsString() summary: string;
}

class WorkDto implements CvWork {
  @IsString() id: string;
  @IsString() company: string;
  @IsString() position: string;
  @IsString() startDate: string;
  @IsString() endDate: string;
  @IsBoolean() current: boolean;
  @IsArray() @IsString({ each: true }) highlights: string[];
}

class EducationDto implements CvEducation {
  @IsString() id: string;
  @IsString() institution: string;
  @IsString() studyType: string;
  @IsString() area: string;
  @IsString() startDate: string;
  @IsString() endDate: string;
}

class SkillGroupDto implements CvSkillGroup {
  @IsString() id: string;
  @IsString() name: string;
  @IsArray() @IsString({ each: true }) keywords: string[];
}

class LanguageDto implements CvLanguage {
  @IsString() id: string;
  @IsString() language: string;
  @IsString() level: string;
}

class CertificationDto implements CvCertification {
  @IsString() id: string;
  @IsString() name: string;
  @IsString() issuer: string;
  @IsString() date: string;
}

class ProjectDto implements CvProject {
  @IsString() id: string;
  @IsString() name: string;
  @IsString() url: string;
  @IsString() description: string;
  @IsArray() @IsString({ each: true }) keywords: string[];
}

export class CvDataDto implements CvData {
  @ValidateNested() @Type(() => BasicsDto) basics: BasicsDto;
  @IsArray() @ValidateNested({ each: true }) @Type(() => WorkDto) work: WorkDto[];
  @IsArray() @ValidateNested({ each: true }) @Type(() => EducationDto) education: EducationDto[];
  @IsArray() @ValidateNested({ each: true }) @Type(() => SkillGroupDto) skills: SkillGroupDto[];

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => LanguageDto)
  languages?: LanguageDto[];
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CertificationDto)
  certifications?: CertificationDto[];
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ProjectDto)
  projects?: ProjectDto[];
}
