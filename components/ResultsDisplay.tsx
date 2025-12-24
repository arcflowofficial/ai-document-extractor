
import React from 'react';
import type { ExtractedField, WorkExperience, Education, LineItem, ReportSection, FormattingSpecs } from '../types';
import { DownloadIcon } from './icons';

interface ResultsDisplayProps {
  data: ExtractedField[];
}

const isWorkExperience = (item: any): item is WorkExperience => {
    return item && typeof item.company === 'string' && typeof item.title === 'string';
};

const isEducation = (item: any): item is Education => {
    return item && typeof item.institution === 'string' && typeof item.degree === 'string';
};

const isLineItem = (item: any): item is LineItem => {
    return item && typeof item.description === 'string' && typeof item.total === 'number';
};

const isReportSection = (item: any): item is ReportSection => {
    return item && typeof item.sectionTitle === 'string' && typeof item.summary === 'string';
};

const isFormattingSpecs = (item: any): item is FormattingSpecs => {
    return item && typeof item.fontFamily === 'string' && typeof item.margins === 'object';
};

export const ResultsDisplay: React.FC<ResultsDisplayProps> = ({ data }) => {
  
  const downloadJSON = () => {
    const jsonString = `data:text/json;charset=utf-8,${encodeURIComponent(JSON.stringify(data, null, 2))}`;
    const link = document.createElement('a');
    link.href = jsonString;
    link.download = 'extracted_data.json';
    link.click();
  };

  const convertToCSV = (jsonData: ExtractedField[]) => {
    if (jsonData.length === 0) return '';
    const headers = ['field', 'value', 'confidence'];
    const csvRows = [
      headers.join(','), 
      ...jsonData.map(row => {
        const field = JSON.stringify(row.field);
        const confidence = row.confidence;
        let valueStr = '';

        if (row.value === null || row.value === undefined) {
          valueStr = '';
        } else if (Array.isArray(row.value) && row.value.length > 0) {
           if(isWorkExperience(row.value[0])) {
               valueStr = (row.value as WorkExperience[]).map(exp => `${exp.title} at ${exp.company} (${exp.startDate || 'N/A'} - ${exp.endDate || 'Present'})`).join('; ');
           } else if (isEducation(row.value[0])) {
               valueStr = (row.value as Education[]).map(edu => `${edu.degree} from ${edu.institution}`).join('; ');
           } else if (isLineItem(row.value[0])) {
               valueStr = (row.value as LineItem[]).map(item => `${item.description}: ${item.total.toFixed(2)}`).join('; ');
           } else if (isReportSection(row.value[0])) {
               valueStr = (row.value as ReportSection[]).map(s => `${s.sectionTitle}: ${s.summary}`).join(' | ');
           } else {
               valueStr = JSON.stringify(row.value);
           }
        } else if (isFormattingSpecs(row.value)) {
            const f = row.value as FormattingSpecs;
            valueStr = `Font: ${f.fontFamily}, Size: ${f.fontSize}, Color: ${f.fontColor}, Margins: (T:${f.margins.top}, B:${f.margins.bottom}, L:${f.margins.left}, R:${f.margins.right})`;
        } else {
          valueStr = String(row.value);
        }

        return [field, JSON.stringify(valueStr), confidence].join(',');
      })
    ];
    return csvRows.join('\n');
  };

  const downloadCSV = () => {
    const csvString = `data:text/csv;charset=utf-8,${encodeURIComponent(convertToCSV(data))}`;
    const link = document.createElement('a');
    link.href = csvString;
    link.download = 'extracted_data.csv';
    link.click();
  };

  const formatValue = (value: ExtractedField['value']) => {
    if (value === null || value === undefined) return <span className="text-gray-400 dark:text-gray-500">N/A</span>;
    if (typeof value === 'number') {
      return value.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    }

    if (isFormattingSpecs(value)) {
        const specs = value as FormattingSpecs;
        return (
            <div className="bg-gray-50 dark:bg-slate-700/30 p-6 rounded-lg border border-gray-200 dark:border-slate-600 mt-2">
                <h4 className="text-lg font-bold text-gray-900 dark:text-gray-100 mb-4 border-b border-gray-200 dark:border-slate-600 pb-2">Formatting &amp; Style</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-base mb-6">
                    <div className="flex flex-col"><span className="text-gray-500 dark:text-gray-400 text-sm uppercase tracking-wide">Font Family</span> <span className="font-semibold text-gray-900 dark:text-gray-100 text-lg">{specs.fontFamily}</span></div>
                    <div className="flex flex-col"><span className="text-gray-500 dark:text-gray-400 text-sm uppercase tracking-wide">Font Size</span> <span className="font-semibold text-gray-900 dark:text-gray-100 text-lg">{specs.fontSize}</span></div>
                    <div className="flex flex-col"><span className="text-gray-500 dark:text-gray-400 text-sm uppercase tracking-wide">Font Color</span> <span className="font-semibold text-gray-900 dark:text-gray-100 text-lg">{specs.fontColor}</span></div>
                    <div className="flex flex-col"><span className="text-gray-500 dark:text-gray-400 text-sm uppercase tracking-wide">Line Spacing</span> <span className="font-semibold text-gray-900 dark:text-gray-100 text-lg">{specs.lineSpacing}</span></div>
                    {specs.pageCount && <div className="flex flex-col"><span className="text-gray-500 dark:text-gray-400 text-sm uppercase tracking-wide">Page Count</span> <span className="font-semibold text-gray-900 dark:text-gray-100 text-lg">{specs.pageCount}</span></div>}
                </div>
                
                <h4 className="text-lg font-bold text-gray-900 dark:text-gray-100 mb-3">Margins (Estimated)</h4>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="bg-white dark:bg-slate-800 p-3 rounded-md shadow-sm border border-gray-100 dark:border-slate-600 text-center">
                        <div className="text-xs text-gray-500 dark:text-gray-400 uppercase font-bold mb-1">Top</div>
                        <div className="text-lg font-bold text-brand-primary dark:text-brand-secondary">{specs.margins.top}</div>
                    </div>
                    <div className="bg-white dark:bg-slate-800 p-3 rounded-md shadow-sm border border-gray-100 dark:border-slate-600 text-center">
                        <div className="text-xs text-gray-500 dark:text-gray-400 uppercase font-bold mb-1">Bottom</div>
                        <div className="text-lg font-bold text-brand-primary dark:text-brand-secondary">{specs.margins.bottom}</div>
                    </div>
                    <div className="bg-white dark:bg-slate-800 p-3 rounded-md shadow-sm border border-gray-100 dark:border-slate-600 text-center">
                        <div className="text-xs text-gray-500 dark:text-gray-400 uppercase font-bold mb-1">Left</div>
                        <div className="text-lg font-bold text-brand-primary dark:text-brand-secondary">{specs.margins.left}</div>
                    </div>
                    <div className="bg-white dark:bg-slate-800 p-3 rounded-md shadow-sm border border-gray-100 dark:border-slate-600 text-center">
                        <div className="text-xs text-gray-500 dark:text-gray-400 uppercase font-bold mb-1">Right</div>
                        <div className="text-lg font-bold text-brand-primary dark:text-brand-secondary">{specs.margins.right}</div>
                    </div>
                </div>
            </div>
        )
    }

    if (Array.isArray(value) && value.length > 0) {
        if (isWorkExperience(value[0])) {
            return (
                <ul className="space-y-4 mt-2">
                    {(value as WorkExperience[]).map((exp, index) => (
                        <li key={index} className="pl-5 border-l-4 border-gray-200 dark:border-slate-600">
                            <p className="text-lg font-bold text-gray-800 dark:text-gray-200">{exp.title}</p> 
                            <p className="text-md text-brand-primary dark:text-brand-secondary font-medium">{exp.company}</p>
                            <p className="text-sm text-gray-500 dark:text-gray-400 mb-2">{exp.startDate} - {exp.endDate || 'Present'}</p>
                            {exp.description && <p className="text-base text-gray-600 dark:text-gray-300 whitespace-pre-wrap leading-relaxed">{exp.description}</p>}
                        </li>
                    ))}
                </ul>
            );
        }

        if (isEducation(value[0])) {
            return (
                 <ul className="space-y-3 mt-2">
                    {(value as Education[]).map((edu, index) => (
                        <li key={index} className="pl-4 border-l-2 border-gray-200 dark:border-slate-600">
                            <p className="font-bold text-gray-800 dark:text-gray-200 text-base">{edu.degree}</p>
                            <p className="text-base text-gray-600 dark:text-gray-400">{edu.institution}</p>
                            <p className="text-sm text-gray-500 dark:text-gray-500">Graduated: {edu.endDate}</p>
                        </li>
                    ))}
                </ul>
            );
        }

        if (isLineItem(value[0])) {
            return (
                <div className="mt-2 border dark:border-slate-600 rounded-lg overflow-hidden shadow-sm">
                    <table className="min-w-full text-base">
                        <thead className="bg-gray-100 dark:bg-slate-700">
                            <tr>
                                <th className="px-4 py-2 text-left font-semibold text-gray-700 dark:text-gray-200">Description</th>
                                <th className="px-4 py-2 text-right font-semibold text-gray-700 dark:text-gray-200">Total</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200 dark:divide-slate-600 bg-white dark:bg-slate-800">
                        {(value as LineItem[]).map((item, index) => (
                           <tr key={index}>
                               <td className="px-4 py-2 text-gray-800 dark:text-gray-200">{item.description}</td>
                               <td className="px-4 py-2 text-right font-mono text-gray-800 dark:text-gray-200">{item.total.toFixed(2)}</td>
                           </tr>
                        ))}
                        </tbody>
                    </table>
                </div>
            )
        }

        if (isReportSection(value[0])) {
            return (
                <div className="space-y-6 mt-4">
                    {(value as ReportSection[]).map((section, index) => (
                        <div key={index} className="bg-white dark:bg-slate-800 p-5 rounded-lg border border-gray-100 dark:border-slate-700 shadow-sm hover:shadow-md transition-shadow">
                            <h5 className="font-bold text-lg text-brand-dark dark:text-brand-secondary mb-2">{section.sectionTitle}</h5>
                            <p className="text-base text-gray-700 dark:text-gray-300 leading-relaxed whitespace-pre-wrap">{section.summary}</p>
                        </div>
                    ))}
                </div>
            )
        }
    }
    
    return <span className="text-base">{String(value)}</span>;
  };

  return (
    <div className="w-full">
      <div className="flex justify-end space-x-3 mb-6">
        <button onClick={downloadJSON} className="flex items-center px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-200 bg-white dark:bg-slate-700 border border-gray-300 dark:border-slate-600 rounded-md hover:bg-gray-50 dark:hover:bg-slate-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-brand-primary dark:focus:ring-offset-slate-800 transition-colors shadow-sm">
          <DownloadIcon />
          <span className="ml-2">Download JSON</span>
        </button>
        <button onClick={downloadCSV} className="flex items-center px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-200 bg-white dark:bg-slate-700 border border-gray-300 dark:border-slate-600 rounded-md hover:bg-gray-50 dark:hover:bg-slate-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-brand-primary dark:focus:ring-offset-slate-800 transition-colors shadow-sm">
          <DownloadIcon />
          <span className="ml-2">Download CSV</span>
        </button>
      </div>
      <div className="border dark:border-slate-700 rounded-xl overflow-hidden shadow-sm">
        <table className="min-w-full divide-y divide-gray-200 dark:divide-slate-700">
          <thead className="bg-gray-100 dark:bg-slate-700">
            <tr>
              <th scope="col" className="px-6 py-4 text-left text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider w-1/5">Field</th>
              <th scope="col" className="px-6 py-4 text-left text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider w-3/5">Extracted Value</th>
              <th scope="col" className="px-6 py-4 text-left text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider w-1/5">Confidence</th>
            </tr>
          </thead>
          <tbody className="bg-white dark:bg-slate-800 divide-y divide-gray-200 dark:divide-slate-700">
            {data.map((item, index) => (
              <tr key={index} className="hover:bg-gray-50 dark:hover:bg-slate-700/30 transition-colors">
                <td className="px-6 py-5 whitespace-nowrap text-sm font-bold text-gray-700 dark:text-gray-300 align-top">{item.field}</td>
                <td className="px-6 py-5 text-gray-600 dark:text-gray-300 align-top">{formatValue(item.value)}</td>
                <td className="px-6 py-5 whitespace-nowrap text-sm text-gray-600 dark:text-gray-300 align-top">
                    <div className="flex items-center">
                        <div className="w-24 bg-gray-200 dark:bg-slate-600 rounded-full h-2.5 mr-3">
                           <div className="bg-gradient-to-r from-brand-primary to-brand-secondary h-2.5 rounded-full" style={{ width: `${item.confidence * 100}%` }}></div>
                        </div>
                        <span className="font-mono text-sm font-medium">{(item.confidence * 100).toFixed(0)}%</span>
                    </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
