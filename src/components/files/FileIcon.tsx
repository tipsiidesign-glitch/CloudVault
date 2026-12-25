import React from 'react';
import { FolderOpen, FileText, Film, Image as ImageIcon, FileArchive, FileCode, Music, File } from 'lucide-react';
import type { FileCategory } from '../../types';
import { cn } from '../../utils/formatters';

interface FileIconProps {
  category: FileCategory;
  className?: string;
}

export const FileIcon: React.FC<FileIconProps> = ({ category, className }) => {
  const base = cn('w-4 h-4 shrink-0', className);
  switch (category) {
    case 'folder':
      return <FolderOpen className={cn(base, 'text-amber-500')} />;
    case 'document':
      return <FileText className={cn(base, 'text-blue-500')} />;
    case 'image':
      return <ImageIcon className={cn(base, 'text-emerald-500')} />;
    case 'video':
      return <Film className={cn(base, 'text-violet-500')} />;
    case 'archive':
      return <FileArchive className={cn(base, 'text-orange-500')} />;
    case 'code':
      return <FileCode className={cn(base, 'text-sky-500')} />;
    case 'audio':
      return <Music className={cn(base, 'text-pink-500')} />;
    default:
      return <File className={cn(base, 'text-[var(--cv-text-muted)]')} />;
  }
};
