"use client";

import { useState } from "react";

interface JsonTableProps {
  data: any;
}

// 객체 내부의 배열들을 찾는 함수
function findArraysInObject(obj: any): { key: string; array: any[] }[] {
  const arrays: { key: string; array: any[] }[] = [];
  
  if (typeof obj !== "object" || obj === null || Array.isArray(obj)) {
    return arrays;
  }
  
  Object.keys(obj).forEach((key) => {
    const value = obj[key];
    if (Array.isArray(value) && value.length > 0) {
      // 배열의 첫 번째 요소가 객체인 경우만 추가 (테이블로 표시 가능한 경우)
      if (typeof value[0] === "object" && value[0] !== null && !Array.isArray(value[0])) {
        arrays.push({ key, array: value });
      }
    }
  });
  
  return arrays;
}

export default function JsonTable({ data }: JsonTableProps) {
  // 배열인 경우
  if (Array.isArray(data)) {
    if (data.length === 0) {
      return (
        <div className="text-center py-8 text-gray-500 dark:text-gray-400">
          빈 배열입니다.
        </div>
      );
    }

    // 배열의 첫 번째 요소가 객체인지 확인
    if (typeof data[0] === "object" && data[0] !== null && !Array.isArray(data[0])) {
      // 모든 객체의 키를 수집 (들쭉날쭉한 데이터 처리)
      const allKeys = new Set<string>();
      data.forEach((item) => {
        if (typeof item === "object" && item !== null) {
          Object.keys(item).forEach((key) => allKeys.add(key));
        }
      });

      const headers = Array.from(allKeys);

      return <FilterableTable data={data} headers={headers} />;
    } else {
      // 배열이지만 객체가 아닌 경우 (단순 배열)
      return (
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
            <thead className="bg-gray-50 dark:bg-gray-700">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  인덱스
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  값
                </th>
              </tr>
            </thead>
            <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
              {data.map((item: any, index: number) => (
                <tr
                  key={index}
                  className="hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                >
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-100">
                    {index}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-900 dark:text-gray-100 break-words">
                    {renderCellValue(item, `index-${index}`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    }
  }

  // 객체인 경우 (단일 객체)
  if (typeof data === "object" && data !== null && !Array.isArray(data)) {
    const arrays = findArraysInObject(data);
    
    // 배열이 있으면 배열을 표로 표시
    if (arrays.length > 0) {
      return <ObjectWithArraysViewer data={data} arrays={arrays} />;
    }
    
    // 배열이 없으면 키-값 쌍으로 표시
    const keys = Object.keys(data);
    return (
      <div className="overflow-x-auto w-full">
        <table className="w-full divide-y divide-gray-200 dark:divide-gray-700" style={{ tableLayout: 'auto' }}>
          <thead className="bg-gray-50 dark:bg-gray-700">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                키
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                값
              </th>
            </tr>
          </thead>
          <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
            {keys.map((key) => (
              <tr
                key={key}
                className="hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
              >
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-gray-100">
                  {key}
                </td>
                <td className="px-6 py-4 text-sm text-gray-900 dark:text-gray-100 break-words">
                  {renderCellValue(data[key], `key-${key}`)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  // 기본값 (단순 값)
  return (
    <div className="text-center py-8 text-gray-500 dark:text-gray-400">
      표로 변환할 수 없는 데이터 형식입니다.
    </div>
  );
}

function renderCellValue(value: any, key: string): React.ReactNode {
  if (value === null) {
    return <span className="text-gray-400 italic">null</span>;
  }
  if (value === undefined) {
    return <span className="text-gray-400 italic">undefined</span>;
  }
  
  // 배열인 경우
  if (Array.isArray(value)) {
    if (value.length === 0) {
      return <span className="text-gray-400 italic">[]</span>;
    }
    return <ArrayCell value={value} cellKey={key} />;
  }
  
  // 객체인 경우
  if (typeof value === "object") {
    return <ObjectCell value={value} cellKey={key} />;
  }
  
  if (typeof value === "boolean") {
    return (
      <span className={value ? "text-green-600 dark:text-green-400" : "text-red-600 dark:text-red-400"}>
        {String(value)}
      </span>
    );
  }
  
  // 문자열인 경우 - 긴 텍스트 처리
  const str = String(value);
  if (str.length > 100) {
    return <LongTextCell text={str} cellKey={key} />;
  }
  
  return <span className="break-words">{str}</span>;
}

// 배열 셀 컴포넌트
function ArrayCell({ value, cellKey }: { value: any[]; cellKey: string }) {
  const [expanded, setExpanded] = useState(false);
  const [selectedArray, setSelectedArray] = useState<any[] | null>(null);
  
  const preview = value.slice(0, 3).map((item, idx) => {
    if (Array.isArray(item)) {
      return `[${item.length}]`;
    }
    if (typeof item === "object" && item !== null) {
      return `{...}`;
    }
    return String(item);
  }).join(", ");
  
  const remaining = value.length - 3;
  
  // 배열 항목 중 배열인 것들 찾기
  const arrayItems = value.filter((item, idx) => Array.isArray(item));
  
  return (
    <>
      <div className="text-xs relative">
        <button
          onClick={(e) => {
            e.stopPropagation();
            setExpanded(!expanded);
          }}
          className="text-blue-600 dark:text-blue-400 hover:underline mr-1 font-semibold"
        >
          [{value.length}]
        </button>
        {expanded ? (
          <div className="absolute z-10 mt-1 left-0 bg-gray-50 dark:bg-gray-800 p-2 rounded border border-gray-200 dark:border-gray-700 max-h-60 overflow-y-auto shadow-lg"
               style={{ maxWidth: '600px', minWidth: '300px' }}
               onClick={(e) => e.stopPropagation()}>
            {value.map((item, idx) => {
              const isArray = Array.isArray(item);
              const isObject = typeof item === "object" && item !== null && !Array.isArray(item);
              
              return (
                <div key={idx} className="mb-1 last:mb-0 text-xs">
                  <span className="text-gray-500 dark:text-gray-400">[{idx}]:</span>{" "}
                  {isArray ? (
                    <button
                      onClick={() => setSelectedArray(item)}
                      className="text-blue-600 dark:text-blue-400 hover:underline font-semibold"
                    >
                      [배열 {item.length}개] - 클릭하여 표로 보기
                    </button>
                  ) : isObject ? (
                    <pre className="text-gray-600 dark:text-gray-300 whitespace-pre-wrap break-words">{JSON.stringify(item, null, 2)}</pre>
                  ) : (
                    <span className="break-words">{String(item)}</span>
                  )}
                </div>
              );
            })}
          </div>
        ) : (
          <span className="text-gray-600 dark:text-gray-400">
            {preview}
            {remaining > 0 && ` ... +${remaining}개`}
            {arrayItems.length > 0 && ` (배열 ${arrayItems.length}개 포함)`}
          </span>
        )}
      </div>
      
      {/* 선택된 배열을 표로 표시하는 모달 */}
      {selectedArray && (
        <ArrayModal 
          array={selectedArray} 
          onClose={() => setSelectedArray(null)}
          title="중첩 배열"
        />
      )}
    </>
  );
}

// 객체 셀 컴포넌트
function ObjectCell({ value, cellKey }: { value: any; cellKey: string }) {
  const [expanded, setExpanded] = useState(false);
  const [selectedArray, setSelectedArray] = useState<{ key: string; array: any[] } | null>(null);
  const keys = Object.keys(value);
  const maxKeysToShow = 5; // 최대 5개 키까지 표시
  const previewKeys = keys.slice(0, maxKeysToShow);
  const remaining = keys.length - maxKeysToShow;
  
  // 객체 안에 배열이 있는지 확인
  const arrayKeys = keys.filter(key => {
    const val = value[key];
    return Array.isArray(val) && val.length > 0 && 
           (typeof val[0] === "object" && val[0] !== null && !Array.isArray(val[0]));
  });
  
  return (
    <>
      <div className="text-xs relative">
        <button
          onClick={(e) => {
            e.stopPropagation();
            setExpanded(!expanded);
          }}
          className="text-blue-600 dark:text-blue-400 hover:underline mr-1 font-semibold"
        >
          {"{" + keys.length + "}"}
        </button>
        {expanded ? (
          <div className="absolute z-10 mt-1 left-0 bg-gray-50 dark:bg-gray-800 p-2 rounded border border-gray-200 dark:border-gray-700 max-h-60 overflow-y-auto shadow-lg"
               style={{ maxWidth: '700px', minWidth: '400px' }}
               onClick={(e) => e.stopPropagation()}>
            <div className="space-y-2">
              {keys.map((key) => {
                const val = value[key];
                const isArray = Array.isArray(val) && val.length > 0 && 
                               (typeof val[0] === "object" && val[0] !== null && !Array.isArray(val[0]));
                const isObject = typeof val === "object" && val !== null && !Array.isArray(val);
                const isSimpleArray = Array.isArray(val) && (!val.length || typeof val[0] !== "object" || Array.isArray(val[0]));
                
                return (
                  <div key={key} className="border-b border-gray-200 dark:border-gray-700 pb-2 last:border-0 last:pb-0">
                    <div className="font-semibold text-gray-700 dark:text-gray-300 mb-1">{key}:</div>
                    {isArray ? (
                      <button
                        onClick={() => setSelectedArray({ key, array: val })}
                        className="text-blue-600 dark:text-blue-400 hover:underline font-semibold text-xs"
                      >
                        [배열 {val.length}개] - 클릭하여 표로 보기
                      </button>
                    ) : isObject ? (
                      <pre className="text-xs text-gray-600 dark:text-gray-300 whitespace-pre-wrap break-words bg-gray-100 dark:bg-gray-900 p-1 rounded">
                        {JSON.stringify(val, null, 2)}
                      </pre>
                    ) : isSimpleArray ? (
                      <span className="text-xs text-gray-600 dark:text-gray-300">
                        {JSON.stringify(val)}
                      </span>
                    ) : (
                      <span className="text-xs text-gray-600 dark:text-gray-300 break-words">
                        {String(val)}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          <span className="text-gray-600 dark:text-gray-400">
            {previewKeys.length > 0 && previewKeys.join(", ")}
            {remaining > 0 && ` ... +${remaining}개`}
            {arrayKeys.length > 0 && ` (배열 ${arrayKeys.length}개 포함)`}
          </span>
        )}
      </div>
      
      {/* 선택된 배열을 표로 표시하는 모달 */}
      {selectedArray && (
        <ArrayModal 
          array={selectedArray.array} 
          onClose={() => setSelectedArray(null)}
          title={selectedArray.key}
        />
      )}
    </>
  );
}

// 긴 텍스트 셀 컴포넌트
function LongTextCell({ text, cellKey }: { text: string; cellKey: string }) {
  const [expanded, setExpanded] = useState(false);
  const preview = text.substring(0, 100);
  
  return (
    <div className="break-words">
      {expanded ? (
        <div>
          <div className="mb-1">{text}</div>
          <button
            onClick={() => setExpanded(false)}
            className="text-xs text-blue-600 dark:text-blue-400 hover:underline"
          >
            접기
          </button>
        </div>
      ) : (
        <div>
          <span>{preview}...</span>
          <button
            onClick={() => setExpanded(true)}
            className="ml-1 text-xs text-blue-600 dark:text-blue-400 hover:underline"
          >
            더보기
          </button>
        </div>
      )}
    </div>
  );
}

// 필터링 가능한 테이블 컴포넌트
function FilterableTable({ data, headers }: { data: any[]; headers: string[] }) {
  const [filters, setFilters] = useState<{ [key: string]: Set<string> }>({});
  const [openFilter, setOpenFilter] = useState<string | null>(null);

  // 각 열의 고유한 값들 추출
  const getUniqueValues = (header: string): { value: string; count: number }[] => {
    const valueCounts: { [key: string]: number } = {};
    
    data.forEach((row) => {
      const value = row[header];
      let key = '';
      
      if (value === null || value === undefined) {
        key = String(value);
      } else if (Array.isArray(value)) {
        key = JSON.stringify(value);
      } else if (typeof value === 'object') {
        key = JSON.stringify(value);
      } else {
        key = String(value);
      }
      
      valueCounts[key] = (valueCounts[key] || 0) + 1;
    });
    
    return Object.entries(valueCounts)
      .map(([value, count]) => ({ value, count }))
      .sort((a, b) => b.count - a.count);
  };

  // 필터링된 데이터
  const filteredData = data.filter((row) => {
    return headers.every((header) => {
      const filterSet = filters[header];
      if (!filterSet || filterSet.size === 0) return true;
      
      const value = row[header];
      let key = '';
      
      if (value === null || value === undefined) {
        key = String(value);
      } else if (Array.isArray(value)) {
        key = JSON.stringify(value);
      } else if (typeof value === 'object') {
        key = JSON.stringify(value);
      } else {
        key = String(value);
      }
      
      return filterSet.has(key);
    });
  });

  const toggleFilter = (header: string, value: string) => {
    setFilters((prev) => {
      const newFilters = { ...prev };
      if (!newFilters[header]) {
        newFilters[header] = new Set();
      }
      const filterSet = new Set(newFilters[header]);
      
      if (filterSet.has(value)) {
        filterSet.delete(value);
      } else {
        filterSet.add(value);
      }
      
      if (filterSet.size === 0) {
        delete newFilters[header];
      } else {
        newFilters[header] = filterSet;
      }
      
      return newFilters;
    });
  };

  const clearFilter = (header: string) => {
    setFilters((prev) => {
      const newFilters = { ...prev };
      delete newFilters[header];
      return newFilters;
    });
  };

  const getValueDisplay = (value: string, maxLength: number = 30): string => {
    if (value.length > maxLength) {
      return value.substring(0, maxLength) + '...';
    }
    return value;
  };

  return (
    <div>
      <div className="mb-4 flex items-center gap-2 flex-wrap">
        <span className="text-sm text-gray-600 dark:text-gray-400">
          총 {data.length}개 중 <span className="font-semibold">{filteredData.length}개</span> 표시
        </span>
        {Object.keys(filters).length > 0 && (
          <button
            onClick={() => setFilters({})}
            className="text-xs px-3 py-1 bg-red-100 dark:bg-red-900 text-red-700 dark:text-red-300 rounded hover:bg-red-200 dark:hover:bg-red-800"
          >
            모든 필터 제거
          </button>
        )}
      </div>
      <div className="overflow-x-auto w-full">
        <table className="w-full divide-y divide-gray-200 dark:divide-gray-700" style={{ tableLayout: 'auto' }}>
          <thead className="bg-gray-50 dark:bg-gray-700">
            <tr>
              {headers.map((header) => {
                const uniqueValues = getUniqueValues(header);
                const activeFilters = filters[header];
                const hasActiveFilter = activeFilters && activeFilters.size > 0;
                
                return (
                  <th
                    key={header}
                    className="px-6 py-4 text-left text-sm font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider relative"
                    style={{ minWidth: '150px' }}
                  >
                    <div className="flex items-center gap-1">
                      <span>{header}</span>
                      <button
                        onClick={() => setOpenFilter(openFilter === header ? null : header)}
                        className={`ml-1 px-1.5 py-0.5 rounded text-xs ${
                          hasActiveFilter
                            ? 'bg-blue-500 text-white'
                            : 'bg-gray-200 dark:bg-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-500'
                        }`}
                        title="필터"
                      >
                        {hasActiveFilter ? `✓ (${activeFilters.size})` : '🔽'}
                      </button>
                    </div>
                    {openFilter === header && (
                      <div className="absolute z-20 mt-1 left-0 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded shadow-lg p-3 max-h-80 overflow-y-auto"
                           style={{ minWidth: '300px', maxWidth: '500px' }}
                           onClick={(e) => e.stopPropagation()}>
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                            {header} 필터
                          </span>
                          {hasActiveFilter && (
                            <button
                              onClick={() => clearFilter(header)}
                              className="text-xs text-red-600 dark:text-red-400 hover:underline"
                            >
                              초기화
                            </button>
                          )}
                        </div>
                        <div className="space-y-1 max-h-60 overflow-y-auto">
                          {uniqueValues.map(({ value, count }) => {
                            const isSelected = activeFilters?.has(value);
                            return (
                              <label
                                key={value}
                                className="flex items-center gap-2 p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded cursor-pointer text-xs"
                              >
                                <input
                                  type="checkbox"
                                  checked={isSelected || false}
                                  onChange={() => toggleFilter(header, value)}
                                  className="rounded"
                                />
                                <span className="flex-1 text-gray-700 dark:text-gray-300">
                                  {getValueDisplay(value)}
                                </span>
                                <span className="text-gray-500 dark:text-gray-400 text-xs">
                                  ({count})
                                </span>
                              </label>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
            {filteredData.length === 0 ? (
              <tr>
                <td colSpan={headers.length} className="px-4 py-8 text-center text-gray-500 dark:text-gray-400">
                  필터 조건에 맞는 데이터가 없습니다.
                </td>
              </tr>
            ) : (
              filteredData.map((row: any, rowIndex: number) => (
                <tr
                  key={rowIndex}
                  className="hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                >
                  {headers.map((header) => (
                    <td
                      key={header}
                      className="px-6 py-4 text-sm text-gray-900 dark:text-gray-100 break-words relative"
                      style={{ minWidth: '150px' }}
                    >
                      {renderCellValue(row[header], `${rowIndex}-${header}`)}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      {openFilter && (
        <div
          className="fixed inset-0 z-10"
          onClick={() => setOpenFilter(null)}
        />
      )}
    </div>
  );
}

// 배열 모달 컴포넌트
function ArrayModal({ array, onClose, title }: { array: any[]; onClose: () => void; title?: string }) {
  if (array.length === 0) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl p-6 max-w-4xl w-full mx-4">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
              {title ? `${title} 배열 표시` : '배열 표시'}
            </h3>
            <button
              onClick={onClose}
              className="text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200"
            >
              ✕
            </button>
          </div>
          <p className="text-gray-500 dark:text-gray-400">빈 배열입니다.</p>
        </div>
      </div>
    );
  }

  // 배열의 첫 번째 요소가 객체인지 확인
  if (typeof array[0] === "object" && array[0] !== null && !Array.isArray(array[0])) {
    const allKeys = new Set<string>();
    array.forEach((item) => {
      if (typeof item === "object" && item !== null) {
        Object.keys(item).forEach((key) => allKeys.add(key));
      }
    });
    const headers = Array.from(allKeys);

    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 p-4">
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl p-6 max-w-6xl w-full max-h-[90vh] overflow-hidden flex flex-col">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
              {title ? `${title} 배열` : '배열'} 표시 ({array.length}개 항목)
            </h3>
            <button
              onClick={onClose}
              className="text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 text-xl"
            >
              ✕
            </button>
          </div>
          <div className="flex-1 overflow-auto">
            <FilterableTable data={array} headers={headers} />
          </div>
        </div>
      </div>
    );
  }

  // 단순 배열인 경우
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 p-4">
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl p-6 max-w-4xl w-full max-h-[90vh] overflow-hidden flex flex-col">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
            배열 표시 ({array.length}개 항목)
          </h3>
          <button
            onClick={onClose}
            className="text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 text-xl"
          >
            ✕
          </button>
        </div>
        <div className="flex-1 overflow-auto">
          <div className="overflow-x-auto w-full">
            <table className="w-full divide-y divide-gray-200 dark:divide-gray-700">
              <thead className="bg-gray-50 dark:bg-gray-700">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                    인덱스
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                    값
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                {array.map((item: any, index: number) => (
                  <tr
                    key={index}
                    className="hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                  >
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-100">
                      {index}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-900 dark:text-gray-100 break-words">
                      {renderCellValue(item, `modal-index-${index}`)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

// 객체 내부에 배열이 있을 때 표시하는 컴포넌트
function ObjectWithArraysViewer({ data, arrays }: { data: any; arrays: { key: string; array: any[] }[] }) {
  const [selectedKey, setSelectedKey] = useState(arrays[0].key);
  const selectedArray = arrays.find(a => a.key === selectedKey)?.array || arrays[0].array;

  // 선택된 배열을 표로 렌더링
  const allKeys = new Set<string>();
  selectedArray.forEach((item: any) => {
    if (typeof item === "object" && item !== null) {
      Object.keys(item).forEach((key) => allKeys.add(key));
    }
  });

  const headers = Array.from(allKeys);

  return (
    <div>
      {arrays.length > 1 && (
        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            표시할 배열 선택:
          </label>
          <select
            value={selectedKey}
            onChange={(e) => setSelectedKey(e.target.value)}
            className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            {arrays.map((arr) => (
              <option key={arr.key} value={arr.key}>
                {arr.key} ({arr.array.length}개 항목)
              </option>
            ))}
          </select>
        </div>
      )}
      <div className="mb-2 text-sm text-gray-600 dark:text-gray-400">
        <span className="font-medium">{selectedKey}</span> 배열 ({selectedArray.length}개 항목)
      </div>
      <FilterableTable data={selectedArray} headers={headers} />
    </div>
  );
}

