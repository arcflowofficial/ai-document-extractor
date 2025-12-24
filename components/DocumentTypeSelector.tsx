
import React from 'react';

interface DocumentTypeSelectorProps {
  value: string;
  onChange: (value: string) => void;
}

const documentTypes = [
  { id: 'invoice', name: 'Invoice' },
  { id: 'resume', name: 'Resume' },
  { id: 'receipt', name: 'Receipt' },
  { id: 'report', name: 'Report' },
];

export const DocumentTypeSelector: React.FC<DocumentTypeSelectorProps> = ({ value, onChange }) => {
  return (
    <div>
      <label htmlFor="doc-type" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
        I'm uploading a...
      </label>
      <select
        id="doc-type"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="block w-full pl-3 pr-10 py-2 text-base border-gray-300 dark:border-slate-600 focus:outline-none focus:ring-brand-primary focus:border-brand-primary sm:text-sm rounded-md bg-white dark:bg-slate-700 text-gray-900 dark:text-gray-200"
      >
        {documentTypes.map((type) => (
          <option key={type.id} value={type.id}>
            {type.name}
          </option>
        ))}
      </select>
    </div>
  );
};
