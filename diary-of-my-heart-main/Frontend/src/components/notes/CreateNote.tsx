import { useState, useEffect } from "react";
import axios from "axios";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";

interface CreateNoteProps {
  onBack: () => void;
  onSaveNote: (note: any) => void;
  editingNote?: any;
  user?: any;
}

interface MediaItem {
  type: "image" | "video";
  url: string;
  description: string;
  file?: File;
}

export const CreateNote = ({ onBack, onSaveNote, editingNote }: CreateNoteProps) => {
  const { toast } = useToast();
  const isEditing = !!editingNote;

  const [formData, setFormData] = useState({
    title: "",
    content: "",
    coverImageUrl: "",
    coverImageFile: undefined as File | undefined
  });

  const [media, setMedia] = useState<MediaItem[]>([]);

  useEffect(() => {
    if (editingNote) {
      setFormData({
        title: editingNote.title,
        content: editingNote.content,
        coverImageUrl: editingNote.coverImage,
        coverImageFile: undefined
      });
      setMedia(editingNote.media || []);
    }
  }, [editingNote]);

  const handleAddMedia = () => {
    setMedia([...media, { type: "image", url: "", description: "" }]);
  };

  const handleMediaChange = (index: number, field: keyof MediaItem, value: any) => {
    const updated = [...media];
    if (field === "file") {
      updated[index].file = value;
    } else {
      updated[index][field] = value;
    }
    setMedia(updated);
  };

  const handleRemoveMedia = (index: number) => {
    setMedia(media.filter((_, i) => i !== index));
  };

  const handleSaveNote = async () => {
    if (!formData.coverImageUrl && !formData.coverImageFile) {
      toast({
        title: "Cover image required 📸",
        description: "Please add a cover image (URL or file).",
        variant: "destructive"
      });
      return;
    }

    if (!formData.content.trim()) {
      toast({
        title: "Content required ✍️",
        description: "Please write something about this memory.",
        variant: "destructive"
      });
      return;
    }

    const token = localStorage.getItem("token");
    if (!token) {
      toast({
        title: "Not logged in 💔",
        description: "Please login before saving.",
        variant: "destructive"
      });
      return;
    }

    const data = new FormData();
    data.append("title", formData.title);
    data.append("content", formData.content);

    if (formData.coverImageFile) {
      data.append("coverImageFile", formData.coverImageFile);
    } else {
      data.append("coverImageUrl", formData.coverImageUrl);
    }

    media.forEach((item) => {
      if (item.file) {
        data.append("mediaFiles", item.file);
      }
    });

    const mediaDescriptions = media.map((item) => ({
      type: item.type,
      url: item.file ? undefined : item.url,
      description: item.description
    }));

    data.append("media", JSON.stringify(mediaDescriptions));

    try {
      let response;
      if (isEditing) {
        response = await axios.put(`http://localhost:5000/api/notes/${editingNote._id}`, data, {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "multipart/form-data"
          }
        });
        toast({
          title: "Memory updated 💖",
          description: "Your note has been updated."
        });
      } else {
        response = await axios.post("http://localhost:5000/api/notes", data, {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "multipart/form-data"
          }
        });
        toast({
          title: "Memory saved 🌸",
          description: "Your memory has been added to the diary."
        });
      }

      onSaveNote(response.data);
      onBack();
    } catch (err: any) {
      toast({
        title: "Error 💔",
        description: err.response?.data?.error || "Something went wrong.",
        variant: "destructive"
      });
    }
  };

  return (
    <div className="max-w-3xl mx-auto p-4 space-y-6 bg-white rounded-xl shadow-lg border border-pink-200">
      <h2 className="text-3xl font-bold text-pink-600 text-center">
        {isEditing ? "Edit Memory" : "Create a New Memory"}
      </h2>

      <div className="space-y-4">
        <div>
          <Label htmlFor="title">Title</Label>
          <Input
            id="title"
            placeholder="e.g. Beach Day 🌊"
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
          />
        </div>

        <div>
          <Label>Cover Image URL</Label>
          <Input
            placeholder="https://your-cover-image.jpg"
            value={formData.coverImageUrl}
            onChange={(e) => setFormData({ ...formData, coverImageUrl: e.target.value })}
          />
          <Label className="mt-2">Or Upload Cover Image</Label>
          <Input
            type="file"
            accept="image/*"
            onChange={(e) => {
              if (e.target.files?.[0]) {
                setFormData({ ...formData, coverImageFile: e.target.files[0] });
              }
            }}
          />
        </div>

        <div>
          <Label htmlFor="content">Memory Description</Label>
          <Textarea
            id="content"
            rows={5}
            placeholder="Describe your memory here..."
            value={formData.content}
            onChange={(e) => setFormData({ ...formData, content: e.target.value })}
          />
        </div>
      </div>

      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-pink-600">Optional Media</h3>
        {media.map((item, index) => (
          <div key={index} className="border p-4 rounded-md space-y-2 bg-pink-50">
            <div>
              <Label>Type</Label>
              <select
                value={item.type}
                onChange={(e) => handleMediaChange(index, "type", e.target.value)}
                className="w-full border rounded-md px-2 py-1"
              >
                <option value="image">Image</option>
                <option value="video">Video</option>
              </select>
            </div>

            <div>
              <Label>Media URL (optional)</Label>
              <Input
                placeholder="https://media-link.jpg or .mp4"
                value={item.url}
                onChange={(e) => handleMediaChange(index, "url", e.target.value)}
              />
            </div>

            <div>
              <Label>Or Upload File</Label>
              <Input
                type="file"
                accept={item.type + "/*"}
                onChange={(e) => {
                  if (e.target.files?.[0]) {
                    handleMediaChange(index, "file", e.target.files[0]);
                  }
                }}
              />
            </div>

            <div>
              <Label>Description</Label>
              <Input
                placeholder="Describe this media"
                value={item.description}
                onChange={(e) => handleMediaChange(index, "description", e.target.value)}
              />
            </div>

            <Button
              variant="destructive"
              onClick={() => handleRemoveMedia(index)}
              className="w-full"
            >
              Remove Media
            </Button>
          </div>
        ))}

        <Button onClick={handleAddMedia} className="w-full bg-pink-500 hover:bg-pink-600 text-white">
          + Add Media
        </Button>
      </div>

      <div className="flex justify-between">
        <Button onClick={onBack} variant="outline" className="border-pink-300">
          Cancel
        </Button>
        <Button onClick={handleSaveNote} className="bg-gradient-to-r from-pink-500 to-purple-600 text-white">
          {isEditing ? "Update Memory 💾" : "Save Memory 💖"}
        </Button>
      </div>
    </div>
  );
};
