"use client";

import { useEffect, useState } from "react";
import { CircleX } from "lucide-react";
import { ChangeEvent } from "react";


type Comment = {
  id: number;
  author: string;
  text: string;
  date: string;
  likes: number;
  image: string | null;
  isAdmin: boolean;
};
type EditableField = "author" | "text" | "image";
type APIError = string | null;
type FormState = { id: number | null; author: string; authorError: string | null, text: string; textError: string | null, image: string, imageError: string | null };

const EMPTY: FormState = { id: null, author: "", authorError: null, text: "", textError: null, image: "", imageError: null };



export default function Home() {
  const [comments, setComments] = useState<Comment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<APIError>(null);
  const [form, setForm] = useState<FormState | null>(null);

  useEffect(() => {
    async function load() {
      setLoading(true);

      try {
        const res = await fetch("/api/comments/get", { cache: "no-store" });

        const { data, hasError, error } = await res.json();

        if (hasError === true) {
          setError(error ? error : "Opps! Something went wrong. Try again.");
        }

        setComments(data);
      } catch {
        setError("There was an error deleting this comment.");
      }
      setLoading(false);
    }
    load();
  }, []);

  async function handleDelete(id: number) {
    if (!confirm("Delete this comment?")) return;
    
    try {
      await fetch("/api/comments/delete", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });

      setComments((prev) => prev.filter((cm) => cm.id != id));
    } catch (error) {
      setError("There was an error deleting this comment.");
    }
  }
  
  async function handleEditComment() {
    if (!form) return;
    
    setError(null);

    if (!validateForm()) {
      return;
    }

    try {
      const res = await fetch("/api/comments/put", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const { data, hasError, error } = await res.json();

      if (hasError === true) {
        setError(error ? error : "Opps! Something went wrong. Try again.");
      }

      setForm(null);
      setComments((prev) => prev.map((c) => (c.id === data.id ? data : c)));
    } catch (error) {
      setError("There was an error updating this comment.");
    }
  }

  async function handleCreateComment() {
    if (!form) return;

    setError(null);

    if (!validateForm()) {
      return;
    }

    try {
      const res = await fetch("/api/comments/post", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({...form, isAdmin: true}), // TODO: here hardcoded isAdmin, will need to be through auth
      });

      const { data, hasError, error } = await res.json();

      if (hasError === true) {
        setError(error ? error : "Opps! Something went wrong. Try again.");
      }

      setForm(null);

      setComments((prev) => [data, ...prev]);
    } catch (error) {
      setError("There was an error creating a new comment.");
    }
  }

  const handleCancelForm = () => {
    setForm(null);
  };

  const validateForm = () => {
    let isValid = true;
    const newErrors: FormState = { ...form! };

    const author = form?.author.trim();

    if (!author) {
      isValid = false;
      newErrors.authorError = "Author is required.";
    }

    if (author && author.length > 36) {
      isValid = false;
      newErrors.authorError = "Author too long. 36 characters or less.";
    }

    const text = form?.text.trim();

    if (!text) {
      isValid = false;
      newErrors.textError = "Comment body is required.";
    }

    if (text && text.length > 512) {
      isValid = false;
      newErrors.textError = "Comment body too long. 512 characters or less.";
    }

    setForm({...newErrors})

    return isValid;
  };

  const handleInputChange = (
    key: EditableField,
    e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    if (!form) return;
    setForm({ ...form, [key]: e.target.value, [`${key}Error`]: null });
  };

  const handleOpenForm = () => {
    if (!form?.text.trim() && !form?.author.trim()) {
      setForm(EMPTY);
    }
  };

  return (
    <div className="flex flex-col flex-1 items-center justify-center">
      <main className="w-full mx-auto bg-white dark:bg-black sm:items-start">
        <header className="flex justify-between items-end mb-6">
          <h1 className="text-2xl">
            Comments
            <span className="text-gray-500">
              {!error && comments.length > 0 ? " | " + comments.length : ""}
            </span>
          </h1>
          <button
            onClick={handleOpenForm}
            className="hover:no-underline underline underline-offset-2"
          >
            Post New Comment
          </button>
        </header>

        {form && (
          <div className="border border-gray-200 rounded-xl mb-6 p-4 drop-shadow-xs">
            <div className="w-full flex justify-between items-end mb-4">
              <h3>{form.id === null ? "Post New Comment" : "Edit Comment"}</h3>
              <button
                onClick={handleCancelForm}
                className="text-sm text-red-300 hover:text-red-500 transition-colors"
              >
                <CircleX strokeWidth={1.75} />
              </button>
            </div>

            <input
              placeholder="Enter your display name."
              value={form.author}
              maxLength={36}
              onChange={(e) => handleInputChange("author", e)}
              className={`lock w-full mb-3 bg-gray-50 p-2.5 px-4 focus:outline-gray-500 ${form?.authorError?.length ? "outline outline-red-400" : ""}`}
            />
            <textarea
              placeholder="What's on your mind..."
              value={form.text}
              onChange={(e) => handleInputChange("text", e)}
              rows={4}
              maxLength={512}
              className={`lock w-full mb-3 bg-gray-50 resize-none p-2.5 px-4 focus:outline-gray-500 ${form?.textError?.length ? "outline outline-red-400" : ""}`}
            />
            <input
              placeholder="Image URL (optional)"
              value={form.image}
              onChange={(e) => handleInputChange("image", e)}
              className="block w-full mb-3 bg-gray-50 p-2.5 px-4 focus:outline-gray-500"
            />

            <div className="flex justify-between items-center mt-8">
              {/* errors */}
              <div className="">
                {!error && <p className="text-red-500">{error}</p>}
                {form.authorError && (
                  <p className="text-red-500">{form.authorError}</p>
                )}
                {form.textError && (
                  <p className="text-red-500">{form.textError}</p>
                )}
              </div>

              {/* action buttons */}
              <div className="flex justify-end items-center">
                {form.id === null ? (
                  <button
                    onClick={handleCreateComment}
                    className="px-12 py-3 rounded-lg bg-green-600 hover:bg-green-500 text-white transition-colors"
                  >
                    Post Comment
                  </button>
                ) : (
                  <button
                    onClick={handleEditComment}
                    className="px-12 py-3 rounded-lg bg-green-600 hover:bg-green-500 text-white transition-colors"
                  >
                    Update Comment
                  </button>
                )}
              </div>
            </div>
          </div>
        )}

        {loading ? (
          <div className="w-full h-36 rounded-xl bg-gray-50 flex justify-center items-center drop-shadow-xs">
            <p>Loading…</p>
          </div>
        ) : error ? (
          <div className="w-full h-36 rounded-xl bg-gray-50 flex justify-center items-center drop-shadow-xs">
            <p>{error}</p>
          </div>
        ) : comments.length === 0 ? (
          <div className="w-full h-36 rounded-xl bg-gray-50 flex justify-center items-center drop-shadow-xs">
            <p>No Comments Yet.</p>
          </div>
        ) : (
          <div className="columns-1 lg:columns-2 gap-4">
            {comments.map((c) => (
              <div
                key={c.id}
                className="relative break-inside-avoid border border-gray-300 drop-shadow-xs hover:bg-gray-50 rounded-xl mb-6 p-4 overflow-clip"
              >
                {c.image && (
                  <img
                    src={c.image}
                    alt={c.author}
                    width={52}
                    height={52}
                    loading="lazy"
                    decoding="async"
                    fetchPriority="low"
                    className="object-cover bg-white mb-4"
                  />
                )}

                {/* header */}
                <div className="mb-3 font-bold">
                  <p className="wrap-break-word">{c.author}</p>
                </div>

                {/* content */}
                <p className="wrap-break-word">{c.text}</p>

                {/* footer */}
                <div className="flex justify-between items-baseline gap-x-4 mt-8 text-sm">
                  <div className="flex gap-x-3 text-gray-400 text-sm">
                    {c.isAdmin === true && (
                      <>
                        <p className="font-semibold">
                          <u>Admin</u>
                        </p>
                        <span>/</span>
                      </>
                    )}
                    <p className="font-semibold">
                      Posted on <u>{new Date(c.date).toLocaleDateString()}</u>
                    </p>
                    <span>/</span>
                    <p className="font-semibold">
                      <u>{c.likes}</u> Likes
                    </p>
                  </div>

                  {/* action buttons */}
                  <div className="flex justify-start items-center gap-x-4">
                    <button
                      onClick={() =>
                        setForm({
                          id: c.id,
                          author: c.author,
                          text: c.text,
                          image: c.image ?? "",
                        })
                      }
                      className="text-blue-400 hover:no-underline underline underline-offset-2"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(c.id)}
                      className="text-red-400 hover:no-underline underline underline-offset-2"
                    >
                      Delete
                    </button>
                  </div>
                </div>

                {form?.id && form.id === c.id && (
                  <div className="absolute top-0 left-0 w-full h-full bg-gray-100 flex justify-center items-center">
                    <p>Editing...</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
