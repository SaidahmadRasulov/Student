import { extractProjectsFromCell } from './bestProjectDetector.js';
import { settingsService } from './settingsService.js';

function getCellText(cell) {
  if (!cell || typeof cell !== 'object') return '';
  if (typeof cell.formattedValue === 'string') return cell.formattedValue.trim();
  if (typeof cell.userEnteredValue?.stringValue === 'string') {
    return cell.userEnteredValue.stringValue.trim();
  }
  if (cell.userEnteredValue?.numberValue !== undefined) {
    return String(cell.userEnteredValue.numberValue).trim();
  }
  return '';
}

function slugify(value) {
  return String(value || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\u0400-\u04ff]+/gi, '-')
    .replace(/^-+|-+$/g, '');
}

function buildFallbackTitle(columnHeader, url) {
  if (columnHeader && !/^Loyiha \d+$/i.test(columnHeader)) {
    return columnHeader;
  }
  try {
    const hostname = new URL(url).hostname.replace(/^www\./, '');
    return hostname || columnHeader || 'Talaba loyihasi';
  } catch {
    return columnHeader || 'Talaba loyihasi';
  }
}

function buildMergeLookup(merges, rowData) {
  const mergedGroupByRow = new Map();
  const mergedStudentByRow = new Map();

  for (const merge of merges) {
    const {
      startRowIndex = 0,
      endRowIndex = 0,
      startColumnIndex = 0,
      endColumnIndex = 0,
    } = merge;

    if (startColumnIndex <= 0 && endColumnIndex > 0) {
      const topValue = getCellText(rowData[startRowIndex]?.values?.[0]);
      if (topValue) {
        for (let r = startRowIndex; r < endRowIndex; r += 1) {
          mergedGroupByRow.set(r, topValue);
        }
      }
    }

    if (startColumnIndex <= 1 && endColumnIndex > 1) {
      const topValue = getCellText(rowData[startRowIndex]?.values?.[1]);
      if (topValue) {
        for (let r = startRowIndex; r < endRowIndex; r += 1) {
          mergedStudentByRow.set(r, topValue);
        }
      }
    }
  }

  return { mergedGroupByRow, mergedStudentByRow };
}

export function transformSheetData(sheetPayload, options = {}) {
  const {
    rowData = [],
    merges = [],
    spreadsheetTitle = 'Saidahmad',
    sheetTitle = 'Projects',
    availableTabs = [],
  } = sheetPayload;

  const enableIsBestFallback =
    options.enableIsBestFallback ?? settingsService.getAll().enableIsBestFallback;

  if (!Array.isArray(rowData) || rowData.length === 0) {
    return {
      metadata: { spreadsheetTitle, sheetTitle, availableTabs, projectColumns: [] },
      groups: [],
      students: [],
      projects: [],
      bestProjects: [],
      recentProjects: [],
      stats: {
        totalStudents: 0,
        totalGroups: 0,
        totalProjects: 0,
        totalBestProjects: 0,
      },
    };
  }

  const headerCells = rowData[0]?.values || [];

  let maxColIndex = Math.max(14, headerCells.length - 1);
  for (let r = 0; r < rowData.length; r += 1) {
    const rowLen = (rowData[r]?.values || []).length;
    if (rowLen - 1 > maxColIndex) {
      maxColIndex = rowLen - 1;
    }
  }

  let isBestColIndex = -1;
  if (enableIsBestFallback) {
    isBestColIndex = headerCells.findIndex(
      (cell) => getCellText(cell).toLowerCase() === 'isbest'
    );
  }

  const projectColumns = [];
  for (let col = 2; col <= maxColIndex; col += 1) {
    if (col === isBestColIndex) continue;
    const headerText = getCellText(headerCells[col]);
    projectColumns.push({
      colIndex: col,
      name: headerText || `Loyiha ${col - 1}`,
    });
  }

  const { mergedGroupByRow, mergedStudentByRow } = buildMergeLookup(merges, rowData);

  const groupMap = new Map();
  const studentMap = new Map();
  const projects = [];

  let lastGroupName = '';

  for (let rowIdx = 1; rowIdx < rowData.length; rowIdx += 1) {
    const cells = rowData[rowIdx]?.values || [];
    const rawGroupName = getCellText(cells[0]) || mergedGroupByRow.get(rowIdx) || '';
    const rawStudentName = getCellText(cells[1]) || mergedStudentByRow.get(rowIdx) || '';

    if (rawGroupName) {
      lastGroupName = rawGroupName;
    }

    const hasAnyProjectCell = projectColumns.some(
      (colDef) =>
        getCellText(cells[colDef.colIndex]) !== '' || cells[colDef.colIndex]?.hyperlink
    );

    if (!rawStudentName && !hasAnyProjectCell) {
      continue;
    }

    const normalizedGroup = rawGroupName || lastGroupName || 'Biriktirilmagan';
    const normalizedStudent = rawStudentName || `Talaba ${rowIdx + 1}`;

    const studentId = `${slugify(normalizedGroup)}--${slugify(normalizedStudent)}`;
    const groupId = slugify(normalizedGroup) || `group-${groupMap.size + 1}`;

    let explicitIsBest = null;
    if (enableIsBestFallback && isBestColIndex >= 0) {
      const val = getCellText(cells[isBestColIndex]).toUpperCase();
      if (val === 'TRUE') explicitIsBest = true;
      else if (val === 'FALSE') explicitIsBest = false;
    }

    if (!groupMap.has(normalizedGroup)) {
      groupMap.set(normalizedGroup, {
        id: groupId,
        name: normalizedGroup,
        studentCount: 0,
        projectCount: 0,
        bestProjectCount: 0,
      });
    }

    let student = studentMap.get(studentId);
    if (!student) {
      student = {
        id: studentId,
        fullName: normalizedStudent,
        group: normalizedGroup,
        groupId,
        rowNumber: rowIdx + 1,
        projectCount: 0,
        bestProjectCount: 0,
        projects: [],
      };
      studentMap.set(studentId, student);
      groupMap.get(normalizedGroup).studentCount += 1;
    }

    for (const colDef of projectColumns) {
      const cell = cells[colDef.colIndex];
      if (!cell) continue;

      const extracted = extractProjectsFromCell(cell, {
        enableIsBestFallback,
        explicitIsBest,
      });

      for (let i = 0; i < extracted.length; i += 1) {
        const item = extracted[i];
        const projectId = `${studentId}-r${rowIdx + 1}-c${colDef.colIndex + 1}-p${i + 1}`;

        const projectRecord = {
          id: projectId,
          title: buildFallbackTitle(colDef.name, item.url),
          description: '',
          category: colDef.name,
          url: item.url,
          isBest: item.isBest,
          detectionSource: item.detectionSource,
          studentId: student.id,
          studentName: student.fullName,
          group: normalizedGroup,
          groupId,
          rowNumber: rowIdx + 1,
          columnIndex: colDef.colIndex + 1,
        };

        projects.push(projectRecord);
        student.projects.push(projectRecord);
        student.projectCount += 1;
        groupMap.get(normalizedGroup).projectCount += 1;

        if (item.isBest) {
          student.bestProjectCount += 1;
          groupMap.get(normalizedGroup).bestProjectCount += 1;
        }
      }
    }
  }

  const groups = Array.from(groupMap.values()).sort((a, b) =>
    a.name.localeCompare(b.name)
  );
  const students = Array.from(studentMap.values());
  const bestProjects = projects.filter((p) => p.isBest);

  const recentProjects = [...projects]
    .sort((a, b) => {
      if (b.rowNumber !== a.rowNumber) return b.rowNumber - a.rowNumber;
      return b.columnIndex - a.columnIndex;
    })
    .slice(0, 8);

  const activeProjectColumns = projectColumns
    .filter(
      (c) =>
        projects.some((p) => p.columnIndex === c.colIndex + 1) ||
        !c.name.startsWith('Loyiha ')
    )
    .map((c) => c.name);

  return {
    metadata: {
      spreadsheetTitle,
      sheetTitle,
      availableTabs,
      projectColumns: activeProjectColumns,
    },
    groups,
    students,
    projects,
    bestProjects,
    recentProjects,
    stats: {
      totalStudents: students.length,
      totalGroups: groups.length,
      totalProjects: projects.length,
      totalBestProjects: bestProjects.length,
    },
  };
}