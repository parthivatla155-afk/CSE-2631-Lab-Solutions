import type { AlgorithmKey, StackFrame, TraceStep } from '../types';

export function parseIntList(raw: string): number[] {
  return raw
    .split(/[\s,;]+/)
    .map((s) => s.trim())
    .filter(Boolean)
    .map((s) => Number(s))
    .filter((n) => Number.isFinite(n))
    .map((n) => Math.trunc(n));
}

function traceCheckReverse(values: Record<string, string>): TraceStep[] {
  const arr = parseIntList(values.array || '');
  if (arr.length === 0) {
    return [{ kind: 'array', array: [], description: 'Enter at least one integer to run the trace.' }];
  }
  const steps: TraceStep[] = [];
  const n = arr.length;

  steps.push({
    kind: 'array',
    array: [...arr],
    description: `Start with input array of length ${n}. Scan from the left to find the first descent.`,
    meta: [{ label: 'Length', value: String(n) }],
  });

  let l = 0;
  while (l < n - 1 && arr[l] <= arr[l + 1]) {
    steps.push({
      kind: 'array',
      array: [...arr],
      indices: { [l]: 'match', [l + 1]: 'active' },
      pointers: [{ index: l, label: 'l', color: 'blue' }],
      description: `Compare A[${l}] = ${arr[l]} ≤ A[${l + 1}] = ${arr[l + 1]}. Still non-decreasing; advance l.`,
      meta: [{ label: 'l', value: String(l) }],
    });
    l++;
  }

  if (l === n - 1) {
    steps.push({
      kind: 'array',
      array: [...arr],
      indices: Object.fromEntries(arr.map((_, i) => [i, 'match'])),
      description: 'No descent found. The array is already sorted in non-decreasing order.',
      output: 'True — Array is already sorted.',
      meta: [{ label: 'Result', value: 'True' }],
    });
    return steps;
  }

  steps.push({
    kind: 'array',
    array: [...arr],
    indices: { [l]: 'warn', [l + 1]: 'warn' },
    pointers: [{ index: l, label: 'l', color: 'amber' }],
    description: `First drop found at l = ${l} (${arr[l]} > ${arr[l + 1]}). Now scan from the right to find r.`,
    meta: [{ label: 'l', value: String(l) }],
  });

  let r = n - 1;
  while (r > 0 && arr[r - 1] <= arr[r]) {
    steps.push({
      kind: 'array',
      array: [...arr],
      indices: { [l]: 'warn', [r]: 'match', [r - 1]: 'active' },
      pointers: [
        { index: l, label: 'l', color: 'amber' },
        { index: r, label: 'r', color: 'blue' },
      ],
      description: `Right scan: A[${r - 1}] = ${arr[r - 1]} ≤ A[${r}] = ${arr[r]}. Decrement r.`,
      meta: [{ label: 'l', value: String(l) }, { label: 'r', value: String(r) }],
    });
    r--;
  }

  const sub = arr.slice(l, r + 1);
  const rangeMap: Record<number, 'range'> = {};
  for (let i = l; i <= r; i++) rangeMap[i] = 'range';

  steps.push({
    kind: 'array',
    array: [...arr],
    indices: rangeMap,
    pointers: [
      { index: l, label: 'l', color: 'blue' },
      { index: r, label: 'r', color: 'blue' },
    ],
    bracketRange: { start: l, end: r, label: `Reverse [${sub.join(', ')}]` },
    description: `Candidate sub-array is A[${l}..${r}] = [${sub.join(', ')}]. Reverse it and check if the whole array becomes sorted.`,
    meta: [{ label: 'l', value: String(l) }, { label: 'r', value: String(r) }, { label: 'Sub-array', value: `[${sub.join(', ')}]` }],
  });

  const reversed = [...arr];
  let i = l;
  let j = r;
  while (i < j) {
    const tmp = reversed[i];
    reversed[i] = reversed[j];
    reversed[j] = tmp;
    i++;
    j--;
  }

  let sorted = true;
  let badIdx = -1;
  for (let k = 0; k < n - 1; k++) {
    if (reversed[k] > reversed[k + 1]) {
      sorted = false;
      badIdx = k;
      break;
    }
  }

  if (sorted) {
    const finalIdx: Record<number, 'match'> = {};
    for (let k = 0; k < n; k++) finalIdx[k] = 'match';
    steps.push({
      kind: 'array',
      array: reversed,
      indices: finalIdx,
      bracketRange: { start: l, end: r, label: 'Reversed segment' },
      description: `After reversing [${sub.join(', ')}], every adjacent pair satisfies A[k] ≤ A[k+1].`,
      output: `True — Reversing sub-array [${sub.join(', ')}] sorts the whole array.`,
      meta: [{ label: 'Result', value: 'True' }],
    });
  } else {
    steps.push({
      kind: 'array',
      array: reversed,
      indices: { [badIdx]: 'warn', [badIdx + 1]: 'warn' },
      description: `Even after reversing [${sub.join(', ')}], A[${badIdx}] = ${reversed[badIdx]} > A[${badIdx + 1}] = ${reversed[badIdx + 1]}.`,
      output: 'False — No single sub-array reversal sorts the array.',
      meta: [{ label: 'Result', value: 'False' }],
    });
  }

  return steps;
}

function traceDecimalToHex(values: Record<string, string>): TraceStep[] {
  const raw = Number(values.number ?? '255');
  const num = Number.isFinite(raw) ? Math.trunc(raw) : 255;
  const HEX = '0123456789ABCDEF';
  const isNeg = num < 0;
  const absNum = Math.abs(num);
  const steps: TraceStep[] = [];

  if (absNum === 0) {
    return [
      {
        kind: 'stack',
        frames: [{ fn: 'toHex(0)', detail: 'Base case: 0 < 16 → "0"', returned: '"0"', active: true }],
        resultSoFar: '0',
        description: 'Base case hit immediately because 0 < 16.',
        output: 'Hexadecimal: 0',
        meta: [{ label: 'Input', value: '0' }, { label: 'Base Case', value: 'n < 16' }],
      },
    ];
  }

  const stack: StackFrame[] = [];
  const calls: { n: number; q: number; r: number; ch: string }[] = [];
  let cur = absNum;
  while (true) {
    const q = Math.floor(cur / 16);
    const r = cur % 16;
    const ch = HEX[r];
    calls.push({ n: cur, q, r, ch });
    if (cur < 16) break;
    cur = q;
  }

  // Push phase
  calls.forEach((c, idx) => {
    stack.forEach((f) => (f.active = false));
    stack.push({
      fn: `toHex(${c.n})`,
      detail: c.n < 16 ? `Base case: ${c.n} < 16 → "${c.ch}"` : `Wait for toHex(${c.q}) + "${c.ch}" (${c.n} % 16 = ${c.r})`,
      active: true,
    });
    steps.push({
      kind: 'stack',
      frames: stack.map((f) => ({ ...f })),
      resultSoFar: isNeg ? '-' : '',
      description:
        idx === calls.length - 1
          ? `Base case reached: ${c.n} < 16 returns "${c.ch}". Begin unwinding the call stack.`
          : `Push toHex(${c.n}): divide ${c.n} ÷ 16 = ${c.q} remainder ${c.r} ('${c.ch}').`,
      meta: [
        { label: 'Depth', value: String(stack.length) },
        { label: 'Remainder', value: `${c.r} → ${c.ch}` },
      ],
    });
  });

  // Unwind phase
  let built = '';
  for (let i = calls.length - 1; i >= 0; i--) {
    const c = calls[i];
    built += c.ch;
    stack[i] = {
      ...stack[i],
      returned: `"${built}"`,
      active: true,
    };
    steps.push({
      kind: 'stack',
      frames: stack.slice(0, i + 1).map((f, idx) => ({ ...f, active: idx === i })),
      resultSoFar: (isNeg ? '-' : '') + built,
      description:
        i === calls.length - 1
          ? `Return "${c.ch}" from base case.`
          : `Unwind toHex(${c.n}): append '${c.ch}' → "${built}".`,
      output: i === 0 ? `Hexadecimal: ${isNeg ? '-' : ''}${built}` : undefined,
      meta: [
        { label: 'Returning', value: c.ch },
        { label: 'Built So Far', value: (isNeg ? '-' : '') + built },
      ],
    });
  }

  return steps;
}

function traceBinarySearch(values: Record<string, string>): TraceStep[] {
  const arr = parseIntList(values.array || '');
  const key = Math.trunc(Number(values.key ?? '0'));
  if (arr.length === 0) {
    return [{ kind: 'array', array: [], description: 'Enter a sorted list of integers to search.' }];
  }
  const steps: TraceStep[] = [];
  let low = 0;
  let high = arr.length - 1;
  let iter = 0;

  while (low <= high) {
    iter++;
    const mid = low + Math.floor((high - low) / 2);
    const indices: Record<number, 'range' | 'active' | 'match' | 'muted'> = {};
    for (let i = 0; i < arr.length; i++) {
      indices[i] = i < low || i > high ? 'muted' : 'range';
    }

    if (arr[mid] === key) {
      indices[mid] = 'match';
      steps.push({
        kind: 'array',
        array: [...arr],
        indices,
        pointers: [
          { index: low, label: 'low', color: 'blue' },
          { index: mid, label: 'mid', color: 'emerald' },
          { index: high, label: 'high', color: 'blue' },
        ],
        description: `Iteration ${iter}: A[${mid}] = ${arr[mid]} matches key ${key}. Position (1-based) = ${mid + 1}.`,
        output: `Element ${key} is found at position ${mid + 1}.`,
        meta: [
          { label: 'low / mid / high', value: `${low} / ${mid} / ${high}` },
          { label: '0-based index', value: String(mid) },
          { label: 'Position', value: String(mid + 1) },
        ],
      });
      return steps;
    }

    indices[mid] = 'active';
    const goRight = arr[mid] < key;
    steps.push({
      kind: 'array',
      array: [...arr],
      indices,
      pointers: [
        { index: low, label: 'low', color: 'blue' },
        { index: mid, label: 'mid', color: 'amber' },
        { index: high, label: 'high', color: 'blue' },
      ],
      description: goRight
        ? `Iteration ${iter}: A[${mid}] = ${arr[mid]} < ${key}. Discard left half; set low = ${mid + 1}.`
        : `Iteration ${iter}: A[${mid}] = ${arr[mid]} > ${key}. Discard right half; set high = ${mid - 1}.`,
      meta: [
        { label: 'low / mid / high', value: `${low} / ${mid} / ${high}` },
        { label: 'Target Key', value: String(key) },
      ],
    });

    if (goRight) low = mid + 1;
    else high = mid - 1;
  }

  steps.push({
    kind: 'array',
    array: [...arr],
    indices: Object.fromEntries(arr.map((_, i) => [i, 'muted'])),
    description: `Search space exhausted (low = ${low} > high = ${high}). Key ${key} is not present.`,
    output: `Element ${key} is not found.`,
    meta: [
      { label: 'Iterations', value: String(iter) },
      { label: 'Result', value: 'Not found' },
    ],
  });

  return steps;
}

function traceInOrderTraversal(values: Record<string, string>): TraceStep[] {
  const arr = parseIntList(values.array || '').slice(0, 15);
  if (arr.length === 0) {
    return [{ kind: 'tree', nodes: [], description: 'Enter level-order node values to build the binary tree.' }];
  }
  const steps: TraceStep[] = [];
  const visited: number[] = [];
  const states: Record<number, 'visited' | 'active'> = {};

  steps.push({
    kind: 'tree',
    nodes: arr,
    nodeStates: {},
    visitedOrder: [],
    description: 'Constructed complete binary tree from level-order input. In-order visits Left → Root → Right.',
    meta: [{ label: 'Nodes', value: String(arr.length) }],
  });

  function dfs(i: number) {
    if (i >= arr.length) return;
    dfs(2 * i + 1);

    visited.push(arr[i]);
    const stepStates: Record<number, 'visited' | 'active'> = { ...states, [i]: 'active' };
    steps.push({
      kind: 'tree',
      nodes: arr,
      nodeStates: stepStates,
      visitedOrder: [...visited],
      description: `Visit node ${arr[i]} (index ${i}): finished left subtree, record ${arr[i]}, then traverse right subtree.`,
      meta: [
        { label: 'Visiting', value: String(arr[i]) },
        { label: 'Visited', value: `${visited.length} / ${arr.length}` },
      ],
    });
    states[i] = 'visited';

    dfs(2 * i + 2);
  }

  dfs(0);

  steps.push({
    kind: 'tree',
    nodes: arr,
    nodeStates: Object.fromEntries(arr.map((_, i) => [i, 'match' as const])),
    visitedOrder: [...visited],
    description: 'In-order traversal complete.',
    output: visited.join(', '),
    meta: [{ label: 'Output', value: visited.join(', ') }],
  });

  return steps;
}

function buildHeapSteps(
  rawArr: number[],
  mode: 'max' | 'min',
  action: { type: 'delete-target'; target: number } | { type: 'kth'; k: number }
): TraceStep[] {
  const heap = [...rawArr].slice(0, 15);
  let size = heap.length;
  if (size === 0) {
    return [{ kind: 'tree', nodes: [], showArray: true, description: 'Enter integer values to build the heap.' }];
  }

  const cmp = (a: number, b: number) => (mode === 'max' ? a > b : a < b);
  const label = mode === 'max' ? 'Max-Heap' : 'Min-Heap';
  const steps: TraceStep[] = [];

  function siftDown(i: number, record: boolean) {
    let best = i;
    while (true) {
      const l = 2 * best + 1;
      const r = 2 * best + 2;
      let target = best;
      if (l < size && cmp(heap[l], heap[target])) target = l;
      if (r < size && cmp(heap[r], heap[target])) target = r;
      if (target !== best) {
        const a = heap[best];
        const b = heap[target];
        [heap[best], heap[target]] = [heap[target], heap[best]];
        if (record) {
          steps.push({
            kind: 'tree',
            nodes: [...heap],
            heapSize: size,
            showArray: true,
            nodeStates: { [best]: 'active', [target]: 'warn' },
            highlightEdges: [[best, target]],
            description: `HeapifyDown: swap ${a} (idx ${best}) with ${b} (idx ${target}) to restore ${label} order.`,
            meta: [{ label: 'Heap Size', value: String(size) }],
          });
        }
        best = target;
      } else {
        break;
      }
    }
  }

  function siftUp(i: number) {
    let idx = i;
    while (idx > 0) {
      const p = Math.floor((idx - 1) / 2);
      if (cmp(heap[idx], heap[p])) {
        const a = heap[idx];
        const b = heap[p];
        [heap[idx], heap[p]] = [heap[p], heap[idx]];
        steps.push({
          kind: 'tree',
          nodes: [...heap],
          heapSize: size,
          showArray: true,
          nodeStates: { [p]: 'active', [idx]: 'warn' },
          highlightEdges: [[p, idx]],
          description: `HeapifyUp: ${a} dominates parent ${b}, so swap indices ${idx} and ${p}.`,
          meta: [{ label: 'Heap Size', value: String(size) }],
        });
        idx = p;
      } else {
        break;
      }
    }
  }

  steps.push({
    kind: 'tree',
    nodes: [...heap],
    heapSize: size,
    showArray: true,
    description: `Initial input array (${size} elements). Run BUILD-${mode.toUpperCase()}-HEAP from index ⌊n/2⌋ - 1 = ${Math.floor(size / 2) - 1} down to 0.`,
    meta: [{ label: 'Heap Size', value: String(size) }],
  });

  // Build heap
  for (let i = Math.floor(size / 2) - 1; i >= 0; i--) {
    siftDown(i, true);
  }

  steps.push({
    kind: 'tree',
    nodes: [...heap],
    heapSize: size,
    showArray: true,
    nodeStates: Object.fromEntries(heap.map((_, i) => [i, 'match' as const])),
    description: `${label} built: [${heap.slice(0, size).join(', ')}].`,
    meta: [{ label: 'Root', value: String(heap[0]) }, { label: 'Heap Size', value: String(size) }],
  });

  if (action.type === 'delete-target') {
    const idx = heap.indexOf(action.target);
    if (idx === -1) {
      steps.push({
        kind: 'tree',
        nodes: [...heap],
        heapSize: size,
        showArray: true,
        description: `Element ${action.target} was not found in the heap.`,
        output: `Element ${action.target} not found.`,
      });
      return steps;
    }

    steps.push({
      kind: 'tree',
      nodes: [...heap],
      heapSize: size,
      showArray: true,
      nodeStates: { [idx]: 'deleted', [size - 1]: 'active' },
      description: `Found target ${action.target} at index ${idx}. Replace it with last element ${heap[size - 1]} (index ${size - 1}) and shrink size.`,
      meta: [{ label: 'Delete Index', value: String(idx) }, { label: 'Replacement', value: String(heap[size - 1]) }],
    });

    heap[idx] = heap[size - 1];
    size--;

    steps.push({
      kind: 'tree',
      nodes: [...heap],
      heapSize: size,
      showArray: true,
      nodeStates: idx < size ? { [idx]: 'warn' } : {},
      description: `Shrunk heap size to ${size}. Restore ${label} property starting at index ${idx}.`,
      meta: [{ label: 'Heap Size', value: String(size) }],
    });

    if (idx < size) {
      const p = Math.floor((idx - 1) / 2);
      if (idx > 0 && cmp(heap[idx], heap[p])) {
        siftUp(idx);
      } else {
        siftDown(idx, true);
      }
    }

    steps.push({
      kind: 'tree',
      nodes: [...heap],
      heapSize: size,
      showArray: true,
      nodeStates: Object.fromEntries(heap.slice(0, size).map((_, i) => [i, 'match' as const])),
      description: `Deletion complete. Valid ${label} after deleting ${action.target}.`,
      output: heap.slice(0, size).join(', '),
      meta: [{ label: 'New Heap', value: heap.slice(0, size).join(', ') }],
    });
  } else {
    const k = Math.max(1, Math.min(size, action.k));
    const extracted: number[] = [];
    for (let step = 1; step <= k; step++) {
      const rootVal = heap[0];
      extracted.push(rootVal);

      steps.push({
        kind: 'tree',
        nodes: [...heap],
        heapSize: size,
        showArray: true,
        nodeStates: { 0: 'deleted', [size - 1]: 'active' },
        description: `Extraction ${step} of ${k}: remove root ${rootVal}. Move last element ${heap[size - 1]} to root.`,
        meta: [{ label: 'Extracted', value: extracted.join(', ') }, { label: 'Remaining', value: String(size - 1) }],
      });

      heap[0] = heap[size - 1];
      size--;
      if (size > 0) siftDown(0, true);
    }

    const ans = extracted[extracted.length - 1];
    steps.push({
      kind: 'tree',
      nodes: [...heap],
      heapSize: size,
      showArray: true,
      nodeStates: Object.fromEntries(heap.slice(0, size).map((_, i) => [i, 'match' as const])),
      description: `Completed ${k} extraction${k > 1 ? 's' : ''}. Extracted order: [${extracted.join(', ')}].`,
      output: `${k}${k === 1 ? 'st' : k === 2 ? 'nd' : k === 3 ? 'rd' : 'th'} ${mode === 'max' ? 'largest' : 'smallest'} element: ${ans}`,
      meta: [{ label: 'Answer', value: String(ans) }, { label: 'Extracted', value: extracted.join(', ') }],
    });
  }

  return steps;
}

function traceInsertionSort(values: Record<string, string>): TraceStep[] {
  const arr = parseIntList(values.array || '');
  if (arr.length === 0) {
    return [{ kind: 'bars', array: [], sortedEnd: -1, description: 'Enter integer values to sort.' }];
  }
  const steps: TraceStep[] = [];
  steps.push({
    kind: 'bars',
    array: [...arr],
    sortedEnd: 0,
    description: `Start: index 0 (${arr[0]}) is trivially sorted.`,
    meta: [{ label: 'Sorted Prefix', value: '1 element' }],
  });

  for (let i = 1; i < arr.length; i++) {
    const key = arr[i];
    let j = i - 1;
    steps.push({
      kind: 'bars',
      array: [...arr],
      sortedEnd: i - 1,
      keyIndex: i,
      description: `Pass ${i}: pick key = ${key} at index ${i} and insert it into the sorted prefix [0..${i - 1}].`,
      meta: [{ label: 'Pass', value: String(i) }, { label: 'key', value: String(key) }],
    });

    while (j >= 0 && arr[j] > key) {
      arr[j + 1] = arr[j];
      steps.push({
        kind: 'bars',
        array: [...arr],
        sortedEnd: i,
        compareIndex: j,
        shiftedIndex: j + 1,
        description: `${arr[j]} > key (${key}), so shift ${arr[j]} right to index ${j + 1}.`,
        meta: [{ label: 'key', value: String(key) }, { label: 'j', value: String(j) }],
      });
      j--;
    }

    arr[j + 1] = key;
    steps.push({
      kind: 'bars',
      array: [...arr],
      sortedEnd: i,
      keyIndex: j + 1,
      description: `Insert key = ${key} at index ${j + 1}. Sorted prefix is now [${arr.slice(0, i + 1).join(', ')}].`,
      meta: [{ label: 'Sorted Prefix', value: `${i + 1} / ${arr.length}` }],
    });
  }

  steps.push({
    kind: 'bars',
    array: [...arr],
    sortedEnd: arr.length - 1,
    description: 'Insertion sort complete. All elements are in increasing order.',
    output: arr.join(', '),
    meta: [{ label: 'Sorted Array', value: arr.join(', ') }],
  });

  return steps;
}

function traceTripletSum(values: Record<string, string>): TraceStep[] {
  const arr = parseIntList(values.array || '');
  const k = Math.trunc(Number(values.target ?? '18'));
  if (arr.length < 3) {
    return [{ kind: 'array', array: arr, description: 'Enter at least 3 distinct integers.' }];
  }
  const sorted = [...arr].sort((a, b) => a - b);
  const steps: TraceStep[] = [];

  steps.push({
    kind: 'array',
    array: sorted,
    description: `Sort the array ascending first: [${sorted.join(', ')}]. Fix i and run two pointers (left, right) to match K = ${k}.`,
    meta: [{ label: 'Target K', value: String(k) }],
  });

  for (let i = 0; i < sorted.length - 2; i++) {
    let left = i + 1;
    let right = sorted.length - 1;
    while (left < right) {
      const sum = sorted[i] + sorted[left] + sorted[right];
      const indices: Record<number, 'active' | 'match' | 'warn' | 'muted'> = {};
      for (let idx = 0; idx < sorted.length; idx++) {
        indices[idx] = idx < i ? 'muted' : 'muted';
      }
      if (sum === k) {
        indices[i] = 'match';
        indices[left] = 'match';
        indices[right] = 'match';
        steps.push({
          kind: 'array',
          array: sorted,
          indices,
          pointers: [
            { index: i, label: 'i', color: 'emerald' },
            { index: left, label: 'L', color: 'emerald' },
            { index: right, label: 'R', color: 'emerald' },
          ],
          description: `Found: ${sorted[i]} + ${sorted[left]} + ${sorted[right]} = ${sum} == K (${k}).`,
          output: `YES — Triplet (${sorted[i]}, ${sorted[left]}, ${sorted[right]}) sums to ${k}.`,
          meta: [
            { label: 'Sum', value: `${sorted[i]} + ${sorted[left]} + ${sorted[right]} = ${sum}` },
            { label: 'Target K', value: String(k) },
          ],
        });
        return steps;
      }

      indices[i] = 'active';
      indices[left] = sum < k ? 'warn' : 'active';
      indices[right] = sum > k ? 'warn' : 'active';
      steps.push({
        kind: 'array',
        array: sorted,
        indices,
        pointers: [
          { index: i, label: 'i', color: 'blue' },
          { index: left, label: 'L', color: sum < k ? 'amber' : 'blue' },
          { index: right, label: 'R', color: sum > k ? 'amber' : 'blue' },
        ],
        description:
          sum < k
            ? `${sorted[i]} + ${sorted[left]} + ${sorted[right]} = ${sum} < ${k}. Move L right.`
            : `${sorted[i]} + ${sorted[left]} + ${sorted[right]} = ${sum} > ${k}. Move R left.`,
        meta: [
          { label: 'Current Sum', value: String(sum) },
          { label: 'Target K', value: String(k) },
        ],
      });

      if (sum < k) left++;
      else right--;
    }
  }

  steps.push({
    kind: 'array',
    array: sorted,
    indices: Object.fromEntries(sorted.map((_, i) => [i, 'muted'])),
    description: `All valid (i, L, R) combinations tested. No triplet sums to K = ${k}.`,
    output: 'NO',
    meta: [{ label: 'Result', value: 'NO' }],
  });
  return steps;
}

function traceDiffPairs(values: Record<string, string>): TraceStep[] {
  const x = parseIntList(values.x || '');
  const y = parseIntList(values.y || '');
  const value = Math.trunc(Number(values.value ?? '4'));
  const steps: TraceStep[] = [];
  const matched: [number, number, number, number][] = [];

  if (x.length === 0 || y.length === 0) {
    return [{ kind: 'dual-list', x, y, value, matchedPairs: [], description: 'Enter integer lists for both X and Y.' }];
  }

  steps.push({
    kind: 'dual-list',
    x,
    y,
    value,
    matchedPairs: [],
    description: `Check each X[i] against Y using a frequency map to find all pairs where |X[i] - Y[j]| = ${value}.`,
    meta: [{ label: 'VALUE', value: String(value) }, { label: 'Matches', value: '0' }],
  });

  if (value >= 0) {
    for (let i = 0; i < x.length; i++) {
      const a = x[i];
      let foundThisRow = false;
      for (let j = 0; j < y.length; j++) {
        if (Math.abs(a - y[j]) === value) {
          matched.push([i, j, a, y[j]]);
          foundThisRow = true;
          steps.push({
            kind: 'dual-list',
            x,
            y,
            value,
            activeX: i,
            activeY: j,
            matchedPairs: [...matched],
            description: `Match found! |${a} - ${y[j]}| = ${value} → pair (${a}, ${y[j]}).`,
            meta: [{ label: 'Checking', value: `X[${i}] = ${a}` }, { label: 'Matches', value: String(matched.length) }],
          });
        }
      }
      if (!foundThisRow) {
        steps.push({
          kind: 'dual-list',
          x,
          y,
          value,
          activeX: i,
          matchedPairs: [...matched],
          description: `Neither ${a + value} nor ${a - value} exists in Y for X[${i}] = ${a}.`,
          meta: [{ label: 'Checking', value: `X[${i}] = ${a}` }, { label: 'Matches', value: String(matched.length) }],
        });
      }
    }
  }

  const out = matched.length ? matched.map((m) => `(${m[2]},${m[3]})`).join(', ') : 'No pairs found.';
  steps.push({
    kind: 'dual-list',
    x,
    y,
    value,
    matchedPairs: [...matched],
    description: `Finished scanning all ${x.length} elements of X.`,
    output: out,
    meta: [{ label: 'Total Pairs', value: String(matched.length) }],
  });

  return steps;
}

function tracePairSumRemaining(values: Record<string, string>): TraceStep[] {
  const arr = parseIntList(values.array || '');
  if (arr.length < 2) {
    return [{ kind: 'balance', array: arr, totalSum: arr[0] ?? 0, targetSum: 0, description: 'Enter at least 2 integers.' }];
  }
  const totalSum = arr.reduce((a, b) => a + b, 0);
  const steps: TraceStep[] = [];

  if (Math.abs(totalSum % 2) !== 0) {
    steps.push({
      kind: 'balance',
      array: arr,
      totalSum,
      targetSum: totalSum / 2,
      matched: false,
      description: `Total sum is ${totalSum} (odd). Because pairSum must equal remainingSum (totalSum / 2), no integer pair can exist.`,
      output: 'No',
      meta: [{ label: 'Total Sum', value: `${totalSum} (odd)` }, { label: 'Target', value: 'N/A' }],
    });
    return steps;
  }

  const targetSum = totalSum / 2;
  steps.push({
    kind: 'balance',
    array: arr,
    totalSum,
    targetSum,
    description: `Total sum = ${totalSum} (even). We need two distinct elements that sum to ${totalSum} / 2 = ${targetSum}.`,
    meta: [{ label: 'Total Sum', value: String(totalSum) }, { label: 'Target Pair Sum', value: String(targetSum) }],
  });

  const seen = new Map<number, number>();
  for (let i = 0; i < arr.length; i++) {
    const x = arr[i];
    const need = targetSum - x;
    if (seen.has(need)) {
      const prevIdx = seen.get(need)!;
      steps.push({
        kind: 'balance',
        array: arr,
        totalSum,
        targetSum,
        pairIndices: [prevIdx, i],
        pairSum: need + x,
        matched: true,
        description: `Found complement ${need} in HashSet! (${need}, ${x}) sums to ${targetSum}, and all remaining elements also sum to ${targetSum}.`,
        output: `YES (${need}, ${x})`,
        meta: [{ label: 'Pair Sum', value: `${need} + ${x} = ${targetSum}` }, { label: 'Remaining Sum', value: String(targetSum) }],
      });
      return steps;
    }

    seen.set(x, i);
    steps.push({
      kind: 'balance',
      array: arr,
      totalSum,
      targetSum,
      pairIndices: [i, i],
      description: `Checking x = ${x}: need ${need}, not yet seen. Insert ${x} into HashSet.`,
      meta: [{ label: 'Need', value: String(need) }, { label: 'Seen Set', value: `{${Array.from(seen.keys()).join(', ')}}` }],
    });
  }

  steps.push({
    kind: 'balance',
    array: arr,
    totalSum,
    targetSum,
    matched: false,
    description: `Scanned all elements. No pair sums to ${targetSum}.`,
    output: 'No',
    meta: [{ label: 'Result', value: 'No' }],
  });
  return steps;
}

export function generateTrace(key: AlgorithmKey, values: Record<string, string>): TraceStep[] {
  switch (key) {
    case 'check-reverse':
      return traceCheckReverse(values);
    case 'decimal-to-hex':
      return traceDecimalToHex(values);
    case 'binary-search':
      return traceBinarySearch(values);
    case 'inorder-traversal':
      return traceInOrderTraversal(values);
    case 'max-heap-delete':
      return buildHeapSteps(parseIntList(values.array || ''), 'max', {
        type: 'delete-target',
        target: Math.trunc(Number(values.target ?? '6')),
      });
    case 'insertion-sort':
      return traceInsertionSort(values);
    case 'triplet-sum':
      return traceTripletSum(values);
    case 'kth-largest-heap':
      return buildHeapSteps(parseIntList(values.array || ''), 'max', {
        type: 'kth',
        k: Math.trunc(Number(values.k ?? '2')),
      });
    case 'diff-pairs':
      return traceDiffPairs(values);
    case 'kth-smallest-heap':
      return buildHeapSteps(parseIntList(values.array || ''), 'min', {
        type: 'kth',
        k: Math.trunc(Number(values.k ?? '3')),
      });
    case 'pair-sum-remaining':
      return tracePairSumRemaining(values);
  }
}
