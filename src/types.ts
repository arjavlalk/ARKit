import type { ComponentType } from 'react';

export type CategoryId =
  | 'images'
  | 'pdf'
  | 'dev'
  | 'data'
  | 'design'
  | 'text'
  | 'career'
  | 'utils'
  | 'security'
  | 'media'
  | 'files'
  | 'business'
  | 'social';

export type FileKind =
  | 'image'
  | 'heic'
  | 'svg'
  | 'pdf'
  | 'audio'
  | 'video'
  | 'zip'
  | 'json'
  | 'csv'
  | 'xml'
  | 'yaml'
  | 'markdown'
  | 'subtitle'
  | 'font'
  | 'text'
  | 'any';

export interface CategoryMeta {
  id: CategoryId;
  name: string;
  shortName: string;
  description: string;
  icon: string;
  accent: string;
}

export interface ToolProps {
  initialFiles?: File[];
  initialText?: string;
  params?: Record<string, string>;
  onOpenTool?: (toolId: string, payload?: { files?: File[]; text?: string }) => void;
}

export interface ToolDef {
  id: string;
  name: string;
  description: string;
  category: CategoryId;
  icon: string;
  keywords?: string[];
  accepts?: FileKind[];
  acceptExts?: string[];
  heavy?: 'HEIC' | 'FFmpeg' | 'AI';
  params?: Record<string, string>;
  featured?: boolean;
  pipelineGroup?: 'image' | 'text';
  load: () => Promise<{ default: ComponentType<ToolProps> }>;
}

export interface DetectedFile {
  file: File;
  kind: FileKind;
  detectedMime: string;
  signatureLabel: string;
  extension: string;
  textPreview?: string;
}
