import { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { Download, Trash2, FileText, Image, FileVideo, FileAudio, File as FileIcon } from 'lucide-react';
import { ProjectFile } from '@/api/files';
import { format } from 'date-fns';

interface FileListProps {
  files: ProjectFile[];
  onDelete: (fileId: string) => void;
  onDownload: (fileId: string, fileName: string) => void;
  loading: boolean;
}

export function FileList({ files, onDelete, onDownload, loading }: FileListProps) {
  const [deletingFileId, setDeletingFileId] = useState<string | null>(null);

  const getFileIcon = (mimeType: string) => {
    if (mimeType.startsWith('image/')) {
      return <Image className="h-8 w-8 text-blue-600" />;
    } else if (mimeType.startsWith('video/')) {
      return <FileVideo className="h-8 w-8 text-purple-600" />;
    } else if (mimeType.startsWith('audio/')) {
      return <FileAudio className="h-8 w-8 text-green-600" />;
    } else if (mimeType.includes('pdf')) {
      return <FileText className="h-8 w-8 text-red-600" />;
    } else if (mimeType.includes('document') || mimeType.includes('word')) {
      return <FileText className="h-8 w-8 text-blue-800" />;
    } else if (mimeType.includes('spreadsheet') || mimeType.includes('excel')) {
      return <FileText className="h-8 w-8 text-green-800" />;
    } else {
      return <FileIcon className="h-8 w-8 text-gray-600" />;
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const handleDelete = async (fileId: string) => {
    console.log('=== FILE LIST: DELETE START ===');
    console.log('File ID to delete:', fileId);
    console.log('File ID type:', typeof fileId);
    
    try {
      setDeletingFileId(fileId);
      await onDelete(fileId);
    } catch (error) {
      console.error('=== FILE LIST: DELETE ERROR ===');
      console.error('Error:', error);
    } finally {
      setDeletingFileId(null);
    }
  };

  const handleDownload = async (fileId: string, fileName: string) => {
    console.log('=== FILE LIST: DOWNLOAD START ===');
    console.log('File ID to download:', fileId);
    console.log('File name:', fileName);
    
    try {
      await onDownload(fileId, fileName);
    } catch (error) {
      console.error('=== FILE LIST: DOWNLOAD ERROR ===');
      console.error('Error:', error);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-32">
        <div className="text-center">
          <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-2 text-sm text-muted-foreground">Loading files...</p>
        </div>
      </div>
    );
  }

  if (files.length === 0) {
    return (
      <Card>
        <CardContent className="p-6 text-center">
          <FileIcon className="mx-auto h-12 w-12 text-gray-400" />
          <h3 className="mt-4 text-lg font-medium">No files uploaded</h3>
          <p className="mt-2 text-sm text-muted-foreground">
            Upload files to share them with your team members.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {files.map((file) => (
        <Card key={file._id}>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                {getFileIcon(file.mimeType)}
                <div className="flex-1 min-w-0">
                  <h4 className="text-sm font-medium truncate">{file.name}</h4>
                  <p className="text-sm text-muted-foreground truncate">
                    {file.originalName}
                  </p>
                  {file.description && (
                    <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
                      {file.description}
                    </p>
                  )}
                  <div className="flex items-center space-x-4 mt-2">
                    <span className="text-xs text-muted-foreground">
                      {formatFileSize(file.size)}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      Uploaded {format(new Date(file.createdAt), 'MMM dd, yyyy')}
                    </span>
                    {file.uploadedBy && (
                      <span className="text-xs text-muted-foreground">
                        by {file.uploadedBy.name}
                      </span>
                    )}
                  </div>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleDownload(file._id, file.originalName)}
                  title="Download file"
                >
                  <Download className="h-4 w-4" />
                </Button>
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button
                      variant="outline"
                      size="sm"
                      className="text-red-600 hover:text-red-700"
                      title="Delete file"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                      <AlertDialogDescription>
                        This action cannot be undone. This will permanently delete the file
                        "{file.name}".
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel disabled={deletingFileId === file._id}>
                        Cancel
                      </AlertDialogCancel>
                      <AlertDialogAction
                        onClick={() => handleDelete(file._id)}
                        disabled={deletingFileId === file._id}
                        className="bg-red-600 hover:bg-red-700"
                      >
                        {deletingFileId === file._id ? 'Deleting...' : 'Delete'}
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}