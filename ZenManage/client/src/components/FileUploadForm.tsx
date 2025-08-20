import { useState, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent } from '@/components/ui/card';
import { Upload, X, FileText } from 'lucide-react';
import { useToast } from '@/hooks/useToast';

interface FileUploadFormProps {
  onSubmit: (file: File, name: string, description: string) => Promise<void>;
  onCancel: () => void;
  loading?: boolean;
}

export function FileUploadForm({ onSubmit, onCancel, loading = false }: FileUploadFormProps) {
  console.log('=== FILE UPLOAD FORM: COMPONENT RENDER ===');
  console.log('Props received:', {
    onSubmit: typeof onSubmit,
    onSubmitValue: onSubmit,
    onCancel: typeof onCancel,
    loading
  });

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [fileName, setFileName] = useState('');
  const [description, setDescription] = useState('');
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  console.log('Selected file:', selectedFile?.name);
  console.log('Uploading state:', loading);
  console.log('Form name:', fileName);

  const handleFileSelect = (file: File) => {
    console.log('=== FILE UPLOAD FORM: FILE SELECTED ===');
    console.log('File selected:', file.name);
    setSelectedFile(file);
    setFileName(file.name);
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileSelect(e.dataTransfer.files[0]);
    }
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleFileSelect(e.target.files[0]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    console.log('=== FILE UPLOAD FORM: SUBMIT START ===');
    console.log('onSubmit type:', typeof onSubmit);
    console.log('onSubmit value:', onSubmit);

    if (!selectedFile) {
      console.log('❌ No file selected');
      toast({
        title: "Error",
        description: "Please select a file to upload",
        variant: "destructive",
      });
      return;
    }

    if (!fileName.trim()) {
      console.log('❌ No file name provided');
      toast({
        title: "Error",
        description: "Please enter a file name",
        variant: "destructive",
      });
      return;
    }

    if (typeof onSubmit !== 'function') {
      console.error('❌ onSubmit is not a function!');
      console.error('onSubmit type:', typeof onSubmit);
      console.error('onSubmit value:', onSubmit);
      toast({
        title: "Error",
        description: "onSubmit is not a function",
        variant: "destructive",
      });
      return;
    }

    try {
      console.log('✅ Calling onSubmit function...');
      console.log('Parameters:', {
        file: selectedFile.name,
        name: fileName.trim(),
        description: description.trim()
      });
      
      await onSubmit(selectedFile, fileName.trim(), description.trim());
      console.log('✅ onSubmit completed successfully');
    } catch (error) {
      console.error('❌ onSubmit failed:', error);
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to upload file",
        variant: "destructive",
      });
    }
  };

  const removeFile = () => {
    setSelectedFile(null);
    setFileName('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="space-y-4">
        {/* File Upload Area */}
        <div
          className={`relative border-2 border-dashed rounded-lg p-6 transition-colors ${
            dragActive
              ? 'border-blue-400 bg-blue-50'
              : 'border-gray-300 hover:border-gray-400'
          }`}
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
        >
          <input
            ref={fileInputRef}
            type="file"
            onChange={handleFileInputChange}
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
            disabled={loading}
          />

          {selectedFile ? (
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <FileText className="h-8 w-8 text-blue-600" />
                <div>
                  <p className="font-medium">{selectedFile.name}</p>
                  <p className="text-sm text-gray-500">
                    {formatFileSize(selectedFile.size)}
                  </p>
                </div>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={removeFile}
                disabled={loading}
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          ) : (
            <div className="text-center">
              <Upload className="mx-auto h-12 w-12 text-gray-400" />
              <div className="mt-4">
                <p className="text-lg font-medium">Drop files here or click to upload</p>
                <p className="text-sm text-gray-500">
                  Support for a single file upload
                </p>
              </div>
            </div>
          )}
        </div>

        {/* File Name Input */}
        <div className="space-y-2">
          <Label htmlFor="fileName">File Name *</Label>
          <Input
            id="fileName"
            value={fileName}
            onChange={(e) => setFileName(e.target.value)}
            placeholder="Enter file name"
            disabled={loading}
            required
          />
        </div>

        {/* Description Input */}
        <div className="space-y-2">
          <Label htmlFor="description">Description</Label>
          <Textarea
            id="description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Enter file description (optional)"
            rows={3}
            disabled={loading}
          />
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex justify-end space-x-3">
        <Button
          type="button"
          variant="outline"
          onClick={onCancel}
          disabled={loading}
        >
          Cancel
        </Button>
        <Button
          type="submit"
          disabled={!selectedFile || !fileName.trim() || loading}
        >
          {loading ? 'Uploading...' : 'Upload File'}
        </Button>
      </div>
    </form>
  );
}