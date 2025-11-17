"use client";

import { useState } from "react";
import JsonTable from "@/components/JsonTable";

export default function Home() {
  const [jsonInput, setJsonInput] = useState("");
  const [jsonData, setJsonData] = useState<any>(null);
  const [error, setError] = useState<string>("");

  const handleParse = () => {
    setError("");
    try {
      const parsed = JSON.parse(jsonInput);
      setJsonData(parsed);
    } catch (err) {
      setError("유효하지 않은 JSON 형식입니다.");
      setJsonData(null);
    }
  };

  const handleClear = () => {
    setJsonInput("");
    setJsonData(null);
    setError("");
  };

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setError("");
    const reader = new FileReader();

    reader.onload = (e) => {
      try {
        const text = e.target?.result as string;
        const parsed = JSON.parse(text);
        setJsonData(parsed);
        setJsonInput(text);
      } catch (err) {
        setError("파일의 JSON 형식이 유효하지 않습니다.");
        setJsonData(null);
      }
    };

    reader.onerror = () => {
      setError("파일을 읽는 중 오류가 발생했습니다.");
      setJsonData(null);
    };

    reader.readAsText(file);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800">
      <div className="container mx-auto px-4 py-8 max-w-full">
        {/* Header */}
        <header className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">
            JSON to Table
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            JSON 데이터를 표 형식으로 변환해주는 개발자용 도구
          </p>
        </header>

        {/* Input Section */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6 mb-6">
          <div className="flex items-center justify-between mb-4">
            <label
              htmlFor="json-input"
              className="block text-sm font-medium text-gray-700 dark:text-gray-300"
            >
              JSON 데이터 입력
            </label>
            <div className="flex gap-2">
              <label className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors font-medium cursor-pointer">
                파일 업로드
                <input
                  type="file"
                  accept=".json,application/json"
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </label>
              <button
                onClick={handleParse}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
              >
                변환하기
              </button>
              <button
                onClick={handleClear}
                className="px-4 py-2 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors font-medium"
              >
                지우기
              </button>
            </div>
          </div>
          <textarea
            id="json-input"
            value={jsonInput}
            onChange={(e) => setJsonInput(e.target.value)}
            placeholder='예시: [{"id": 1, "name": "John", "email": "john@example.com"}, {"id": 2, "name": "Jane", "email": "jane@example.com"}]'
            className="w-full h-48 p-4 border border-gray-300 dark:border-gray-600 rounded-lg font-mono text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-900 dark:text-gray-100 resize-y"
          />
          {error && (
            <p className="mt-2 text-sm text-red-600 dark:text-red-400">
              {error}
            </p>
          )}
        </div>

        {/* Table Section */}
        {jsonData && (
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-8">
            <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-6">
              결과 표
            </h2>
            <JsonTable data={jsonData} />
          </div>
        )}
      </div>
    </div>
  );
}
