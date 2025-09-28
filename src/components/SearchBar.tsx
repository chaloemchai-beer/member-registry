"use client";

import { FormEvent, useState } from "react";

interface SearchBarProps {
  onSearch: (q: string) => void;
}

export default function SearchBar({ onSearch }: SearchBarProps) {
  const [value, setValue] = useState("");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onSearch(value.trim());
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="mb-6 flex items-center gap-2 rounded-2xl border border-slate-200 bg-white/80 p-2 shadow-sm backdrop-blur transition hover:shadow-md"
    >
      <input
        type="search"
        value={value}
        onChange={(event) => setValue(event.target.value)}
        placeholder="ค้นหาด้วยชื่อหรือนามสกุล..."
        className="w-full rounded-full border-none bg-transparent px-3 py-2 text-sm text-slate-600 placeholder:text-slate-400 focus:outline-none"
      />
      <button
        type="submit"
        className="rounded-full bg-gradient-to-r from-blue-500 to-indigo-500 px-4 py-2 text-sm font-medium text-white shadow-sm transition hover:from-blue-600 hover:to-indigo-600"
      >
        ค้นหา
      </button>
    </form>
  );
}