import type { PaperMeta, QuestionItem } from '../types';

export const PAPERS: PaperMeta[] = [
  {
    id: 1,
    label: 'Paper 1',
    title: 'Array, Recursion & Binary Search',
    timeLimit: '60 minutes',
    maxMarks: 15,
    session: '2026-2027/Odd',
    imageUrl: '/assets/aistudio/WhatsApp_Image_2026-12-19_at_9.31.40_PM_d98927b2.jpeg',
    imageAlt: 'Lab Test Paper 1 — CSE 2631 Algorithm Analysis and Design-1',
  },
  {
    id: 2,
    label: 'Paper 2',
    title: 'Binary Tree, Max-Heap & Insertion Sort',
    timeLimit: '60 minutes',
    maxMarks: 15,
    session: '2026-2027/Odd',
    imageUrl: '/assets/aistudio/WhatsApp_Image_2026-12-19_at_9.22.25_PM_83a2b364.jpeg',
    imageAlt: 'Lab Test Paper 2 — CSE 2631 Algorithm Analysis and Design-1',
  },
  {
    id: 3,
    label: 'Paper 3',
    title: 'Sub-array Reverse, 3-Sum & Kth Largest',
    timeLimit: '60 minutes',
    maxMarks: 15,
    session: '2026-2027/Odd',
    imageUrl: '/assets/aistudio/WhatsApp_Image_2026-12-19_at_9.21.59_PM_f2378b8d.jpeg',
    imageAlt: 'Lab Test Paper 3 — CSE 2631 Algorithm Analysis and Design-1',
  },
  {
    id: 4,
    label: 'Paper 4',
    title: 'Difference Pairs, Kth Smallest & Pair Sum',
    timeLimit: '1 hour',
    maxMarks: 15,
    session: '2026-27/Odd',
    imageUrl: '/assets/aistudio/WhatsApp_Image_2026-12-19_at_9.21.50_PM_55e5ee51.jpeg',
    imageAlt: 'Lab Test Paper 4 — CSE 2631 Algorithms Analysis and Design-1',
  },
];

export const EVALUATION_RUBRIC = [
  { marks: '5 / 5', criteria: 'Correct implementation with satisfactory response to questions' },
  { marks: '4 / 5', criteria: 'Correct implementation with unsatisfactory response to questions' },
  { marks: '3 / 5', criteria: 'Partial (min 50%) implementation with satisfactory response to questions' },
  { marks: '2 / 5', criteria: 'Partial (min 50%) implementation with unsatisfactory response to questions' },
  { marks: '1 / 5', criteria: 'Attempt to build the logic with satisfactory response to questions' },
];

export const COURSE_OUTCOMES = [
  { code: 'CO1', description: 'Design algorithms using principles of computing and mathematics (asymptotic worst-case analysis and tractability).' },
  { code: 'CO2', description: 'Construct basic and advanced data structures (arrays, stacks, queues, trees, heaps / priority queues) for efficient problem solving.' },
  { code: 'CO3', description: 'Analyze engineering problems using graph algorithms for optimal solution design.' },
  { code: 'CO4', description: 'Formulate solutions for optimization problems using the greedy algorithm technique.' },
  { code: 'CO5', description: 'Design algorithms to solve problems using the divide and conquer technique.' },
  { code: 'CO6', description: 'Develop dynamic programming solutions for overlapping subproblems and optimal substructure.' },
];

const CHECK_REVERSE_CONTENT = {
  algorithmKey: 'check-reverse' as const,
  title: 'Check Reverse Sub-array',
  shortTitle: 'Check reverse',
  co: 'CO2',
  ll: 'L3',
  marks: 5,
  prompt: 'Given an array of integers, find if reversing a single contiguous sub-array makes the entire array sorted in non-decreasing order.',
  sampleCases: [
    {
      label: 'Sample Case',
      input: 'A = [1, 2, 6, 5, 4, 7]',
      expected: 'True — Explanation: Reversing sub-array [6, 5, 4] makes the whole array sorted.',
    },
  ],
  timeComplexity: 'O(n)',
  spaceComplexity: 'O(1)',
  approachSummary:
    'Find the first index l where A[l] > A[l + 1] and the last index r where A[r - 1] > A[r]. If no inversion exists, the array is already sorted. Otherwise, reverse A[l..r] in-place (or verify it is non-increasing and fits smoothly between A[l - 1] and A[r + 1]).',
  inputHint: 'Comma-separated integers',
  inputPresets: [
    { label: 'Paper Example', values: { array: '1, 2, 6, 5, 4, 7' } },
    { label: 'Already Sorted', values: { array: '1, 2, 3, 4, 5' } },
    { label: 'Not Possible', values: { array: '1, 2, 5, 4, 3, 6, 4' } },
    { label: 'Full Reverse', values: { array: '9, 7, 5, 3, 1' } },
  ],
  javaCode: `import java.util.Scanner;
import java.util.Arrays;

public class CheckReverse {
    static boolean canSortByReversing(int[] arr) {
        int n = arr.length;
        if (n <= 1) return true;

        // 1. Find the first index where the array stops increasing
        int l = 0;
        while (l < n - 1 && arr[l] <= arr[l + 1]) {
            l++;
        }

        // Array is already sorted
        if (l == n - 1) {
            System.out.println("True Explanation: Array is already sorted.");
            return true;
        }

        // 2. Find the last index where the array stops increasing
        int r = n - 1;
        while (r > 0 && arr[r - 1] <= arr[r]) {
            r--;
        }

        // Copy sub-array for explanation before checking/reversing
        int[] sub = Arrays.copyOfRange(arr, l, r + 1);

        // 3. Reverse sub-array arr[l..r]
        int i = l, j = r;
        while (i < j) {
            int temp = arr[i];
            arr[i] = arr[j];
            arr[j] = temp;
            i++;
            j--;
        }

        // 4. Verify the entire array is now sorted
        for (int k = 0; k < n - 1; k++) {
            if (arr[k] > arr[k + 1]) {
                System.out.println("False");
                return false;
            }
        }

        System.out.println("True Explanation: Reversing sub array "
                + Arrays.toString(sub) + " the whole array gets sorted.");
        return true;
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        System.out.print("Enter size of array: ");
        int n = sc.nextInt();
        int[] arr = new int[n];
        System.out.println("Enter " + n + " elements:");
        for (int i = 0; i < n; i++) {
            arr[i] = sc.nextInt();
        }
        canSortByReversing(arr);
        sc.close();
    }
}`,
  pythonCode: `def can_sort_by_reversing(arr):
    n = len(arr)
    if n <= 1:
        return True, []

    l = 0
    while l < n - 1 and arr[l] <= arr[l + 1]:
        l += 1
    if l == n - 1:
        return True, []

    r = n - 1
    while r > 0 and arr[r - 1] <= arr[r]:
        r -= 1

    sub = arr[l:r + 1]
    candidate = arr[:l] + sub[::-1] + arr[r + 1:]

    if all(candidate[i] <= candidate[i + 1] for i in range(n - 1)):
        return True, sub
    return False, []

arr = list(map(int, input("Enter elements: ").split()))
ok, sub = can_sort_by_reversing(arr)
if ok and sub:
    print(f"True Explanation: Reversing sub array {sub} the whole array gets sorted.")
elif ok:
    print("True Explanation: Array is already sorted.")
else:
    print("False")`,
  pseudocode: `ALGORITHM CheckReverse(A[0..n-1])
1. l ← 0
2. WHILE l < n - 1 AND A[l] <= A[l + 1]: l ← l + 1
3. IF l = n - 1: RETURN True (already sorted)
4. r ← n - 1
5. WHILE r > 0 AND A[r - 1] <= A[r]: r ← r - 1
6. Reverse A[l..r] in-place
7. FOR k ← 0 TO n - 2:
     IF A[k] > A[k + 1]: RETURN False
8. RETURN True`,
  viva: [
    {
      question: 'Why is this O(n) instead of O(n log n)?',
      answer: 'A sorting-based approach copies and sorts the array in O(n log n). Scanning from the left for the first dip (l), from the right for the last dip (r), reversing A[l..r], and checking order each take at most one linear pass — O(n) time and O(1) extra space.',
    },
    {
      question: 'What if the array is already sorted?',
      answer: 'The first while loop advances l to n - 1 immediately and returns True because reversing any single-element sub-array leaves it sorted.',
    },
    {
      question: 'Can we check without modifying the input array?',
      answer: 'Yes: verify that A[l..r] is strictly/weakly non-increasing, and also check boundary conditions (l == 0 or A[r] >= A[l - 1]) and (r == n - 1 or A[l] <= A[r + 1]).',
    },
    {
      question: 'What about duplicate elements like [1, 3, 3, 2, 2, 4]?',
      answer: 'Wait — with duplicates, using <= in the initial scan can skip past the first 3 into the second 3, leaving a dip [3, 2]. So for strict duplicate safety, scan strictly increasing (<) or expand l left while A[l] == A[l-1] and r right while A[r] == A[r+1] if you want to reverse the exact maximal equal run.',
    },
  ],
};

export const QUESTIONS: QuestionItem[] = [
  // PAPER 1
  {
    id: 'p1-q1',
    paperId: 1,
    number: 1,
    ...CHECK_REVERSE_CONTENT,
    alsoAppearsIn: 'Also in Paper 3 · Q1',
  },
  {
    id: 'p1-q2',
    paperId: 1,
    number: 2,
    algorithmKey: 'decimal-to-hex',
    title: 'Decimal to Hexadecimal (Recursive)',
    shortTitle: 'Decimal to hex (recursive)',
    co: 'CO2',
    ll: 'L3',
    marks: 5,
    prompt: 'Write a program that takes an integer in decimal form as input and prints its hexadecimal representation. Implement the solution using a recursive approach.',
    sampleCases: [
      { label: 'Example 1', input: 'n = 255', expected: 'Hexadecimal: FF' },
      { label: 'Example 2', input: 'n = 419', expected: 'Hexadecimal: 1A3' },
      { label: 'Zero Case', input: 'n = 0', expected: 'Hexadecimal: 0' },
    ],
    timeComplexity: 'O(log₁₆ n)',
    spaceComplexity: 'O(log₁₆ n)',
    approachSummary:
      'Recursively divide the decimal integer by 16 before printing the remainder on the unwinding phase of the call stack. Because remainders are printed after the recursive call returns, the most significant hex digit appears first.',
    inputHint: 'Any integer (base 10)',
    inputPresets: [
      { label: '255 → FF', values: { number: '255' } },
      { label: '419 → 1A3', values: { number: '419' } },
      { label: '26 → 1A', values: { number: '26' } },
      { label: '0 → 0', values: { number: '0' } },
      { label: '-42 → -2A', values: { number: '-42' } },
    ],
    javaCode: `import java.util.Scanner;

public class DecimalToHexRecursive {
    static final char[] HEX_DIGITS = "0123456789ABCDEF".toCharArray();

    static String toHex(int n) {
        if (n < 16) {
            return String.valueOf(HEX_DIGITS[n]);
        }
        return toHex(n / 16) + HEX_DIGITS[n % 16];
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        System.out.print("Enter a decimal integer: ");
        int num = sc.nextInt();

        if (num == 0) {
            System.out.println("Hexadecimal: 0");
        } else if (num < 0) {
            // Convert magnitude safely (handles Integer.MIN_VALUE via long)
            long absVal = -(long) num;
            System.out.println("Hexadecimal: -" + toHexLong(absVal));
        } else {
            System.out.println("Hexadecimal: " + toHex(num));
        }
        sc.close();
    }

    static String toHexLong(long n) {
        if (n < 16) {
            return String.valueOf(HEX_DIGITS[(int) n]);
        }
        return toHexLong(n / 16) + HEX_DIGITS[(int) (n % 16)];
    }
}`,
    pythonCode: `HEX_DIGITS = "0123456789ABCDEF"

def decimal_to_hex(n: int) -> str:
    if n < 0:
        return "-" + decimal_to_hex(-n)
    if n < 16:
        return HEX_DIGITS[n]
    return decimal_to_hex(n // 16) + HEX_DIGITS[n % 16]

num = int(input("Enter a decimal integer: "))
print("Hexadecimal:", decimal_to_hex(num))`,
    pseudocode: `ALGORITHM DecToHex(n)
  HEX ← "0123456789ABCDEF"
  IF n < 0:
    RETURN "-" + DecToHex(-n)
  IF n < 16:
    RETURN HEX[n]
  RETURN DecToHex(floor(n / 16)) + HEX[n mod 16]`,
    viva: [
      {
        question: 'Why must the remainder be printed AFTER the recursive call?',
        answer: 'Division yields the least significant digit first (right to left). Calling the recursion first pushes remainders onto the call stack; printing on return unwinds them in LIFO order so the most significant digit comes first.',
      },
      {
        question: 'What is the base case and why is it needed?',
        answer: 'The base case is n < 16 (a single hex digit 0–F). Without it, n / 16 would eventually stay 0 and cause infinite recursion (StackOverflowError).',
      },
      {
        question: 'How many recursive calls are made for an integer n?',
        answer: 'Approximately ⌊log₁₆(n)⌋ + 1 calls — the number of hexadecimal digits in n. So both time and call-stack space are O(log n).',
      },
    ],
  },
  {
    id: 'p1-q3',
    paperId: 1,
    number: 3,
    algorithmKey: 'binary-search',
    title: 'Binary Search in a Sorted List',
    shortTitle: 'Binary search',
    co: 'CO2',
    ll: 'L3',
    marks: 5,
    prompt: 'Write a program to search a given key in a sorted list of n integers using the Binary Search algorithm.',
    sampleCases: [
      {
        label: 'Sample Case',
        input: 'A = [2, 5, 7, 9, 11, 14, 18, 21, 26], Key = 11',
        expected: 'Element 11 is found at position 5.',
      },
    ],
    timeComplexity: 'O(log n)',
    spaceComplexity: 'O(1)',
    approachSummary:
      'Maintain search bounds low and high. Compare the target key with arr[mid] where mid = low + (high - low) / 2 to avoid integer overflow. Discard the half that cannot contain the key until found or low > high. Report 1-based position (mid + 1) to match the paper output.',
    inputHint: 'Sorted array and target key',
    inputPresets: [
      { label: 'Paper Example', values: { array: '2, 5, 7, 9, 11, 14, 18, 21, 26', key: '11' } },
      { label: 'First Element', values: { array: '2, 5, 7, 9, 11, 14, 18, 21, 26', key: '2' } },
      { label: 'Last Element', values: { array: '2, 5, 7, 9, 11, 14, 18, 21, 26', key: '26' } },
      { label: 'Not Found', values: { array: '2, 5, 7, 9, 11, 14, 18, 21, 26', key: '15' } },
    ],
    javaCode: `import java.util.Scanner;

public class BinarySearch {
    static int binarySearch(int[] arr, int key) {
        int low = 0;
        int high = arr.length - 1;

        while (low <= high) {
            int mid = low + (high - low) / 2; // prevents overflow

            if (arr[mid] == key) {
                return mid; // 0-based index
            } else if (arr[mid] < key) {
                low = mid + 1; // search right half
            } else {
                high = mid - 1; // search left half
            }
        }
        return -1; // key not found
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        System.out.print("Enter number of elements: ");
        int n = sc.nextInt();
        int[] arr = new int[n];

        System.out.println("Enter " + n + " sorted integers:");
        for (int i = 0; i < n; i++) {
            arr[i] = sc.nextInt();
        }

        System.out.print("Enter key to search: ");
        int key = sc.nextInt();

        int idx = binarySearch(arr, key);
        if (idx != -1) {
            System.out.println("Element " + key + " is found at position " + (idx + 1) + ".");
        } else {
            System.out.println("Element " + key + " is not found.");
        }
        sc.close();
    }
}`,
    pythonCode: `def binary_search(arr, key):
    low, high = 0, len(arr) - 1
    while low <= high:
        mid = low + (high - low) // 2
        if arr[mid] == key:
            return mid
        elif arr[mid] < key:
            low = mid + 1
        else:
            high = mid - 1
    return -1

arr = list(map(int, input("Enter sorted array: ").split()))
key = int(input("Enter key: "))
idx = binary_search(arr, key)
if idx != -1:
    print(f"Element {key} is found at position {idx + 1}.")
else:
    print(f"Element {key} is not found.")`,
    pseudocode: `ALGORITHM BinarySearch(A[0..n-1], key)
1. low ← 0, high ← n - 1
2. WHILE low <= high:
     mid ← low + floor((high - low) / 2)
     IF A[mid] = key: RETURN mid
     ELSE IF A[mid] < key: low ← mid + 1
     ELSE: high ← mid - 1
3. RETURN -1`,
    viva: [
      {
        question: 'Why write mid = low + (high - low) / 2 instead of (low + high) / 2?',
        answer: 'For very large arrays, low + high can overflow a 32-bit signed integer. Subtracting low first keeps the intermediate sum within range.',
      },
      {
        question: 'What is the recurrence relation for Binary Search?',
        answer: 'T(n) = T(n/2) + O(1). By Master Theorem (a = 1, b = 2, f(n) = O(1)), T(n) = Θ(log n).',
      },
      {
        question: 'Why does the output say position 5 for key 11 when index is 4?',
        answer: 'Arrays in Java use 0-based indexing (arr[4] == 11), while human-readable position in the question paper is 1-based (idx + 1 = 5).',
      },
      {
        question: 'Does Binary Search work on an unsorted array or a linked list?',
        answer: 'No on an unsorted array (ordering invariant fails). On a linked list it is inefficient because finding the middle takes O(n) time instead of O(1) random access.',
      },
    ],
  },

  // PAPER 2
  {
    id: 'p2-q1',
    paperId: 2,
    number: 1,
    algorithmKey: 'inorder-traversal',
    title: 'Binary Tree In-order Traversal (Recursive)',
    shortTitle: 'In-order traversal',
    co: 'CO2',
    ll: 'L3',
    marks: 5,
    prompt: 'Write a Java program to implement in-order traversal in a binary tree using a recursive program. Take user input.',
    sampleCases: [
      {
        label: 'Sample Case',
        input: '7, 6, 2, 9, 5, 1 (level-order binary tree)',
        expected: '9, 6, 5, 7, 1, 2',
      },
    ],
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(h)',
    approachSummary:
      'Build the complete binary tree from level-order user input (index i has left child at 2i + 1 and right child at 2i + 2). Then recursively visit Left subtree → print Root → visit Right subtree.',
    inputHint: 'Level-order node values',
    inputPresets: [
      { label: 'Paper Example', values: { array: '7, 6, 2, 9, 5, 1' } },
      { label: 'Complete 7-Node', values: { array: '1, 2, 3, 4, 5, 6, 7' } },
      { label: 'BST Example', values: { array: '8, 4, 12, 2, 6, 10, 14' } },
    ],
    javaCode: `import java.util.Scanner;

public class InOrderTraversal {
    static class Node {
        int data;
        Node left, right;
        Node(int data) {
            this.data = data;
        }
    }

    // Build binary tree from level-order array input
    static Node buildTree(int[] arr, int i) {
        if (i >= arr.length) return null;
        Node root = new Node(arr[i]);
        root.left = buildTree(arr, 2 * i + 1);
        root.right = buildTree(arr, 2 * i + 2);
        return root;
    }

    // Recursive In-order traversal: Left -> Root -> Right
    static void inOrder(Node root) {
        if (root == null) return;
        inOrder(root.left);
        System.out.print(root.data + " ");
        inOrder(root.right);
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        System.out.print("Enter number of nodes: ");
        int n = sc.nextInt();
        int[] arr = new int[n];

        System.out.println("Enter " + n + " node values (level order):");
        for (int i = 0; i < n; i++) {
            arr[i] = sc.nextInt();
        }

        Node root = buildTree(arr, 0);
        System.out.print("In-order traversal: ");
        inOrder(root);
        System.out.println();
        sc.close();
    }
}`,
    pythonCode: `class Node:
    def __init__(self, data):
        self.data = data
        self.left = None
        self.right = None

def build_tree(arr, i=0):
    if i >= len(arr):
        return None
    root = Node(arr[i])
    root.left = build_tree(arr, 2 * i + 1)
    root.right = build_tree(arr, 2 * i + 2)
    return root

def inorder(root, out):
    if root is None:
        return
    inorder(root.left, out)
    out.append(root.data)
    inorder(root.right, out)

arr = list(map(int, input("Enter node values: ").split()))
result = []
inorder(build_tree(arr), result)
print("In-order traversal:", ", ".join(map(str, result)))`,
    pseudocode: `ALGORITHM InOrder(node)
  IF node = NULL: RETURN
  InOrder(node.left)
  VISIT(node.data)
  InOrder(node.right)`,
    viva: [
      {
        question: 'In what order are nodes visited in Pre-order, In-order, and Post-order?',
        answer: 'Pre-order: Root → Left → Right. In-order: Left → Root → Right. Post-order: Left → Right → Root.',
      },
      {
        question: 'What is the space complexity of recursive in-order traversal?',
        answer: 'O(h) where h is the height of the tree — O(log n) for a balanced/complete binary tree and O(n) for a skewed tree.',
      },
      {
        question: 'What special property does in-order traversal have on a Binary Search Tree (BST)?',
        answer: 'It visits all keys of a BST in sorted (non-decreasing) order.',
      },
    ],
  },
  {
    id: 'p2-q2',
    paperId: 2,
    number: 2,
    algorithmKey: 'max-heap-delete',
    title: 'Delete an Element from a Max-Heap',
    shortTitle: 'Max-heap delete',
    co: 'CO2',
    ll: 'L3',
    marks: 5,
    prompt: 'Write a Java program to delete an element from a max-heap. Take user input.',
    sampleCases: [
      {
        label: 'Sample Case',
        input: 'Heap: [9, 7, 2, 6, 5, 1], Delete: 6',
        expected: 'Printed paper output: 9, 7, 2, 5, 1 (see note below)',
      },
    ],
    printedNote:
      'Important lab-test note: Replacing the deleted element 6 (index 3) with the last element 1 (standard O(log n) heap deletion) produces [9, 7, 2, 1, 5], which is a valid max-heap. The paper’s sample output [9, 7, 2, 5, 1] is obtained if elements after 6 are shifted left and max-heapified. Mention the O(log n) swap-with-last method in viva — both produce valid max-heaps.',
    timeComplexity: 'O(n) search + O(log n) fix',
    spaceComplexity: 'O(1)',
    approachSummary:
      'Find the target element in the max-heap array. Replace it with the last element of the heap, decrement heap size by 1, then restore the max-heap property by bubbling down (heapifyDown) or bubbling up (heapifyUp) if the replacement is greater than its parent.',
    inputHint: 'Max-heap elements and element to delete',
    inputPresets: [
      { label: 'Paper Example (del 6)', values: { array: '9, 7, 2, 6, 5, 1', target: '6' } },
      { label: 'Delete Root (9)', values: { array: '9, 7, 2, 6, 5, 1', target: '9' } },
      { label: 'Bubble Up Case', values: { array: '50, 30, 40, 10, 5, 38, 35', target: '5' } },
    ],
    javaCode: `import java.util.Scanner;

public class MaxHeapDelete {
    static void swap(int[] heap, int i, int j) {
        int temp = heap[i];
        heap[i] = heap[j];
        heap[j] = temp;
    }

    static void heapifyDown(int[] heap, int size, int i) {
        int largest = i;
        int left = 2 * i + 1;
        int right = 2 * i + 2;

        if (left < size && heap[left] > heap[largest]) largest = left;
        if (right < size && heap[right] > heap[largest]) largest = right;

        if (largest != i) {
            swap(heap, i, largest);
            heapifyDown(heap, size, largest);
        }
    }

    static void heapifyUp(int[] heap, int i) {
        while (i > 0) {
            int parent = (i - 1) / 2;
            if (heap[i] > heap[parent]) {
                swap(heap, i, parent);
                i = parent;
            } else {
                break;
            }
        }
    }

    static void buildMaxHeap(int[] heap, int size) {
        for (int i = size / 2 - 1; i >= 0; i--) {
            heapifyDown(heap, size, i);
        }
    }

    static int deleteElement(int[] heap, int size, int target) {
        int idx = -1;
        for (int i = 0; i < size; i++) {
            if (heap[i] == target) {
                idx = i;
                break;
            }
        }
        if (idx == -1) {
            System.out.println("Element " + target + " not found in heap.");
            return size;
        }

        // Replace deleted element with the last element
        heap[idx] = heap[size - 1];
        size--;

        // Restore max-heap property (either bubble up or bubble down)
        if (idx < size) {
            int parent = (idx - 1) / 2;
            if (idx > 0 && heap[idx] > heap[parent]) {
                heapifyUp(heap, idx);
            } else {
                heapifyDown(heap, size, idx);
            }
        }
        return size;
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        System.out.print("Enter number of elements: ");
        int n = sc.nextInt();
        int[] heap = new int[n];
        System.out.println("Enter " + n + " elements:");
        for (int i = 0; i < n; i++) {
            heap[i] = sc.nextInt();
        }
        buildMaxHeap(heap, n);

        System.out.print("Deleted element: ");
        int target = sc.nextInt();

        int newSize = deleteElement(heap, n, target);
        System.out.print("Output: ");
        for (int i = 0; i < newSize; i++) {
            System.out.print(heap[i] + (i < newSize - 1 ? ", " : ""));
        }
        System.out.println();
        sc.close();
    }
}`,
    pythonCode: `def heapify_down(heap, size, i):
    largest = i
    left, right = 2 * i + 1, 2 * i + 2
    if left < size and heap[left] > heap[largest]:
        largest = left
    if right < size and heap[right] > heap[largest]:
        largest = right
    if largest != i:
        heap[i], heap[largest] = heap[largest], heap[i]
        heapify_down(heap, size, largest)

def heapify_up(heap, i):
    while i > 0:
        parent = (i - 1) // 2
        if heap[i] > heap[parent]:
            heap[i], heap[parent] = heap[parent], heap[i]
            i = parent
        else:
            break

def delete_element(heap, target):
    if target not in heap:
        print(f"Element {target} not found.")
        return heap
    idx = heap.index(target)
    heap[idx] = heap[-1]
    heap.pop()
    if idx < len(heap):
        if idx > 0 and heap[idx] > heap[(idx - 1) // 2]:
            heapify_up(heap, idx)
        else:
            heapify_down(heap, len(heap), idx)
    return heap

heap = list(map(int, input("Enter max-heap elements: ").split()))
target = int(input("Deleted element: "))
print("Output:", ", ".join(map(str, delete_element(heap, target))))`,
    pseudocode: `ALGORITHM DeleteFromMaxHeap(H, size, target)
1. Find index idx such that H[idx] = target
2. IF not found: RETURN size
3. H[idx] ← H[size - 1]
4. size ← size - 1
5. IF idx > 0 AND H[idx] > H[parent(idx)]:
     HeapifyUp(H, idx)
   ELSE:
     HeapifyDown(H, size, idx)
6. RETURN size`,
    viva: [
      {
        question: 'Why might we need HeapifyUp after replacing an arbitrary deleted node?',
        answer: 'When deleting the root, the replacement only ever moves down. When deleting an arbitrary interior/leaf node, the last element swapped into idx might actually be larger than its new parent, so we must check upward too.',
      },
      {
        question: 'What is the time complexity of BUILD-HEAP?',
        answer: 'Building a heap bottom-up from i = n/2 - 1 down to 0 runs in O(n) linear time — not O(n log n).',
      },
      {
        question: 'Why does the paper show 9, 7, 2, 5, 1 when deleting 6 from 9, 7, 2, 6, 5, 1?',
        answer: 'Standard swap-with-last gives [9, 7, 2, 1, 5] (valid max-heap, O(log n) restore). Shifting the remaining elements left after removing 6 gives [9, 7, 2, 5, 1] (also a valid max-heap, though shifting takes O(n)).',
      },
    ],
  },
  {
    id: 'p2-q3',
    paperId: 2,
    number: 3,
    algorithmKey: 'insertion-sort',
    title: 'Insertion Sort (Increasing Order)',
    shortTitle: 'Insertion sort',
    co: 'CO2',
    ll: 'L3',
    marks: 5,
    prompt: 'Write a Java program to implement insertion sort to sort a given list of integers in increasing order. Take user input.',
    sampleCases: [
      {
        label: 'Sample Case',
        input: '7, 6, 2, 9, 5, 1',
        expected: '1, 2, 5, 6, 7, 9',
      },
    ],
    timeComplexity: 'O(n²) worst · O(n) best',
    spaceComplexity: 'O(1)',
    approachSummary:
      'Iterate from index i = 1 to n - 1. Save key = arr[i], shift all elements in the sorted prefix arr[0..i-1] that are strictly greater than key one slot to the right, and insert key into the open position.',
    inputHint: 'Comma-separated integers',
    inputPresets: [
      { label: 'Paper Example', values: { array: '7, 6, 2, 9, 5, 1' } },
      { label: 'Reverse Sorted', values: { array: '10, 8, 6, 4, 2' } },
      { label: 'Nearly Sorted', values: { array: '1, 2, 4, 3, 5, 6' } },
    ],
    javaCode: `import java.util.Scanner;

public class InsertionSort {
    static void insertionSort(int[] arr) {
        int n = arr.length;
        for (int i = 1; i < n; i++) {
            int key = arr[i];
            int j = i - 1;

            // Shift elements greater than key one position ahead
            while (j >= 0 && arr[j] > key) {
                arr[j + 1] = arr[j];
                j--;
            }
            arr[j + 1] = key;
        }
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        System.out.print("Enter number of elements: ");
        int n = sc.nextInt();
        int[] arr = new int[n];

        System.out.println("Enter " + n + " integers:");
        for (int i = 0; i < n; i++) {
            arr[i] = sc.nextInt();
        }

        insertionSort(arr);

        System.out.print("Sorted output: ");
        for (int i = 0; i < n; i++) {
            System.out.print(arr[i] + (i < n - 1 ? ", " : ""));
        }
        System.out.println();
        sc.close();
    }
}`,
    pythonCode: `def insertion_sort(arr):
    for i in range(1, len(arr)):
        key = arr[i]
        j = i - 1
        while j >= 0 and arr[j] > key:
            arr[j + 1] = arr[j]
            j -= 1
        arr[j + 1] = key
    return arr

arr = list(map(int, input("Enter integers: ").split()))
print("Output:", ", ".join(map(str, insertion_sort(arr))))`,
    pseudocode: `ALGORITHM InsertionSort(A[0..n-1])
FOR i ← 1 TO n - 1:
  key ← A[i]
  j ← i - 1
  WHILE j >= 0 AND A[j] > key:
    A[j + 1] ← A[j]
    j ← j - 1
  A[j + 1] ← key`,
    viva: [
      {
        question: 'Is Insertion Sort stable and in-place?',
        answer: 'Yes to both. It uses O(1) auxiliary space (in-place) and strictly checks arr[j] > key (never >=), so equal elements preserve their original relative order (stable).',
      },
      {
        question: 'When does Insertion Sort achieve O(n) best-case time?',
        answer: 'When the input array is already sorted. The inner while loop fails on the very first comparison for every element, doing only n - 1 comparisons total.',
      },
      {
        question: 'Why is Insertion Sort used inside hybrid sorts like Timsort?',
        answer: 'For small or nearly sorted sub-arrays, Insertion Sort has tiny constant overhead, strong cache locality, and beats O(n log n) algorithms in practice.',
      },
    ],
  },

  // PAPER 3
  {
    id: 'p3-q1',
    paperId: 3,
    number: 1,
    ...CHECK_REVERSE_CONTENT,
    alsoAppearsIn: 'Also in Paper 1 · Q1',
  },
  {
    id: 'p3-q2',
    paperId: 3,
    number: 2,
    algorithmKey: 'triplet-sum',
    title: 'Subset of Size 3 with Sum K',
    shortTitle: 'Triplet sum = K',
    co: 'CO2',
    ll: 'L3',
    marks: 5,
    prompt: 'Given an array of n distinct positive integers, find if there is a subset of size 3 whose sum is equal to a given value K.',
    sampleCases: [
      { label: 'Case 1', input: 'A = [3, 4, 8, 1, 2, 16, 15, 7, 11], K = 18', expected: 'YES (e.g., 1 + 2 + 15 = 18)' },
      { label: 'Case 2', input: 'A = [3, 4, 8, 1, 2, 16, 15, 7, 11], K = 36', expected: 'NO' },
    ],
    timeComplexity: 'O(n²)',
    spaceComplexity: 'O(1) extra',
    approachSummary:
      'Sort the array first in O(n log n). Fix each element arr[i] and run a two-pointer scan (left = i + 1, right = n - 1) on the remaining suffix to test whether arr[i] + arr[left] + arr[right] == K.',
    inputHint: 'Array of distinct integers and target K',
    inputPresets: [
      { label: 'Paper Case 1 (K=18)', values: { array: '3, 4, 8, 1, 2, 16, 15, 7, 11', target: '18' } },
      { label: 'Paper Case 2 (K=36)', values: { array: '3, 4, 8, 1, 2, 16, 15, 7, 11', target: '36' } },
      { label: 'Max Triplet (K=42)', values: { array: '3, 4, 8, 1, 2, 16, 15, 7, 11', target: '42' } },
    ],
    javaCode: `import java.util.Arrays;
import java.util.Scanner;

public class TripletSumK {
    static boolean hasTripletWithSum(int[] arr, int k) {
        int n = arr.length;
        Arrays.sort(arr);

        for (int i = 0; i < n - 2; i++) {
            int left = i + 1;
            int right = n - 1;

            while (left < right) {
                int sum = arr[i] + arr[left] + arr[right];
                if (sum == k) {
                    System.out.println("YES (Triplet: "
                            + arr[i] + ", " + arr[left] + ", " + arr[right] + ")");
                    return true;
                } else if (sum < k) {
                    left++;
                } else {
                    right--;
                }
            }
        }
        System.out.println("NO");
        return false;
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        System.out.print("Enter number of elements: ");
        int n = sc.nextInt();
        int[] arr = new int[n];
        System.out.println("Enter " + n + " distinct positive integers:");
        for (int i = 0; i < n; i++) {
            arr[i] = sc.nextInt();
        }
        System.out.print("Enter target sum K: ");
        int k = sc.nextInt();

        hasTripletWithSum(arr, k);
        sc.close();
    }
}`,
    pythonCode: `def has_triplet(arr, k):
    arr.sort()
    n = len(arr)
    for i in range(n - 2):
        left, right = i + 1, n - 1
        while left < right:
            total = arr[i] + arr[left] + arr[right]
            if total == k:
                return True, (arr[i], arr[left], arr[right])
            elif total < k:
                left += 1
            else:
                right -= 1
    return False, None

arr = list(map(int, input("Enter array: ").split()))
k = int(input("Enter K: "))
found, triplet = has_triplet(arr, k)
print(f"YES {triplet}" if found else "NO")`,
    pseudocode: `ALGORITHM TripletSum(A[0..n-1], K)
1. Sort A in non-decreasing order
2. FOR i ← 0 TO n - 3:
     left ← i + 1, right ← n - 1
     WHILE left < right:
       sum ← A[i] + A[left] + A[right]
       IF sum = K: RETURN YES
       ELSE IF sum < K: left ← left + 1
       ELSE: right ← right - 1
3. RETURN NO`,
    viva: [
      {
        question: 'How does sorting reduce complexity from O(n³) to O(n²)?',
        answer: 'Brute force tests all C(n, 3) triplets in O(n³). Sorting lets us replace the two inner loops with a linear two-pointer sweep (left/right), cutting each outer iteration to O(n).',
      },
      {
        question: 'Why does incrementing left increase the sum and decrementing right decrease it?',
        answer: 'Because the array is sorted in ascending order: moving left forward picks a larger value, and moving right backward picks a smaller value.',
      },
      {
        question: 'Could we use a HashSet instead of sorting?',
        answer: 'Yes: fix i, then solve Two-Sum for K - arr[i] using a HashSet on the suffix. It is still O(n²) time, with O(n) extra space.',
      },
    ],
  },
  {
    id: 'p3-q3',
    paperId: 3,
    number: 3,
    algorithmKey: 'kth-largest-heap',
    title: 'Kth Largest Element Using Max-Heap',
    shortTitle: 'Kth largest (heap)',
    co: 'CO2',
    ll: 'L3',
    marks: 5,
    prompt: 'Write a program to find the kth largest element from a given list of n integers. (NOTE: Use the concept of CREATE-HEAP and Delete-Element from Heap.)',
    sampleCases: [
      {
        label: 'Example',
        input: 'A = [12, 3, 5, 7, 19, 4], k = 2',
        expected: '2nd largest element is: 12',
      },
    ],
    timeComplexity: 'O(n + k log n)',
    spaceComplexity: 'O(1) extra',
    approachSummary:
      'Build a max-heap from the input array using CREATE-HEAP / BUILD-HEAP in O(n). Then execute Delete-Max (remove root, move last element to root, heapifyDown) exactly k times; the kth deleted root is the kth largest element.',
    inputHint: 'Integers and k (1-based)',
    inputPresets: [
      { label: 'Example (k=2)', values: { array: '12, 3, 5, 7, 19, 4', k: '2' } },
      { label: 'Largest (k=1)', values: { array: '3, 2, 7, 4, 6, 5, 8', k: '1' } },
      { label: '3rd Largest', values: { array: '10, 4, 15, 20, 1, 8, 12', k: '3' } },
    ],
    javaCode: `import java.util.Scanner;

public class KthLargestHeap {
    static void swap(int[] heap, int i, int j) {
        int temp = heap[i];
        heap[i] = heap[j];
        heap[j] = temp;
    }

    static void heapifyDown(int[] heap, int size, int i) {
        int largest = i;
        int left = 2 * i + 1;
        int right = 2 * i + 2;

        if (left < size && heap[left] > heap[largest]) largest = left;
        if (right < size && heap[right] > heap[largest]) largest = right;

        if (largest != i) {
            swap(heap, i, largest);
            heapifyDown(heap, size, largest);
        }
    }

    // CREATE-HEAP / BUILD-MAX-HEAP in O(n)
    static void createMaxHeap(int[] heap, int size) {
        for (int i = size / 2 - 1; i >= 0; i--) {
            heapifyDown(heap, size, i);
        }
    }

    // DELETE-ELEMENT (extract max root) in O(log n)
    static int deleteMax(int[] heap, int size) {
        int maxVal = heap[0];
        heap[0] = heap[size - 1];
        heapifyDown(heap, size - 1, 0);
        return maxVal;
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        System.out.print("Enter number of elements: ");
        int n = sc.nextInt();
        int[] heap = new int[n];

        System.out.println("Enter " + n + " integers:");
        for (int i = 0; i < n; i++) {
            heap[i] = sc.nextInt();
        }

        System.out.print("Enter k: ");
        int k = sc.nextInt();

        if (k < 1 || k > n) {
            System.out.println("Invalid k. Must be between 1 and " + n + ".");
            sc.close();
            return;
        }

        createMaxHeap(heap, n);
        int size = n;
        int kthLargest = 0;

        for (int i = 0; i < k; i++) {
            kthLargest = deleteMax(heap, size);
            size--;
        }

        System.out.println("Kth largest element (k = " + k + ") is: " + kthLargest);
        sc.close();
    }
}`,
    pythonCode: `def heapify_down(heap, size, i):
    largest = i
    l, r = 2 * i + 1, 2 * i + 2
    if l < size and heap[l] > heap[largest]:
        largest = l
    if r < size and heap[r] > heap[largest]:
        largest = r
    if largest != i:
        heap[i], heap[largest] = heap[largest], heap[i]
        heapify_down(heap, size, largest)

def create_max_heap(heap):
    for i in range(len(heap) // 2 - 1, -1, -1):
        heapify_down(heap, len(heap), i)

def kth_largest(arr, k):
    heap = arr[:]
    create_max_heap(heap)
    size = len(heap)
    val = None
    for _ in range(k):
        val = heap[0]
        heap[0] = heap[size - 1]
        size -= 1
        heapify_down(heap, size, 0)
    return val

arr = list(map(int, input("Enter elements: ").split()))
k = int(input("Enter k: "))
print(f"{k}th largest element:", kth_largest(arr, k))`,
    pseudocode: `ALGORITHM KthLargest(A[0..n-1], k)
1. CREATE-MAX-HEAP(A, n)          // O(n)
2. size ← n
3. FOR step ← 1 TO k:             // O(k log n)
     maxVal ← A[0]
     A[0] ← A[size - 1]
     size ← size - 1
     HeapifyDown(A, size, 0)
4. RETURN maxVal`,
    viva: [
      {
        question: 'Why start BUILD-HEAP from i = n/2 - 1 instead of n - 1?',
        answer: 'Indices from n/2 to n - 1 are all leaf nodes, which trivially satisfy the heap property by themselves.',
      },
      {
        question: 'What is the time complexity of finding the kth largest using a max-heap?',
        answer: 'O(n) to build the max-heap plus k × O(log n) deletions = O(n + k log n), which beats O(n log n) sorting whenever k is small.',
      },
      {
        question: 'What if k is close to n (e.g., k = n - 1)?',
        answer: 'Finding the (n - k + 1)th smallest using a min-heap or maintaining a min-heap of size k runs faster in practice.',
      },
    ],
  },

  // PAPER 4
  {
    id: 'p4-q1',
    paperId: 4,
    number: 1,
    algorithmKey: 'diff-pairs',
    title: 'Pairs with Absolute Difference VALUE',
    shortTitle: 'Difference pairs',
    co: 'CO2',
    ll: 'L3',
    marks: 5,
    prompt: 'Given a VALUE and two lists of integers X and Y. Find all pairs of elements (X[i], Y[j]) such that the absolute difference of X[i] and Y[j] is the VALUE, where i = j or i ≠ j.',
    sampleCases: [
      {
        label: 'Sample Case',
        input: 'VALUE: 4, X: [1, 5, 4, 3, 7], Y: [2, 9, 6, 7, 8]',
        expected: '(5,9), (4,8), (3,7)',
      },
    ],
    timeComplexity: 'O(n + m)',
    spaceComplexity: 'O(m)',
    approachSummary:
      'Store all elements of Y in a frequency HashMap. For each element x in X, check if (x + VALUE) exists in Y and (if VALUE != 0) if (x - VALUE) exists in Y. This prints matching pairs in O(n + m) average time while preserving X order.',
    inputHint: 'VALUE, list X, and list Y',
    inputPresets: [
      { label: 'Paper Example', values: { value: '4', x: '1, 5, 4, 3, 7', y: '2, 9, 6, 7, 8' } },
      { label: 'VALUE = 2', values: { value: '2', x: '1, 4, 6, 8', y: '3, 6, 10, 2' } },
      { label: 'VALUE = 0', values: { value: '0', x: '2, 4, 7', y: '1, 4, 7, 9' } },
    ],
    javaCode: `import java.util.*;

public class AbsoluteDiffPairs {
    static void findPairs(int[] x, int[] y, int value) {
        if (value < 0) {
            System.out.println("No pairs found (absolute difference cannot be negative).");
            return;
        }

        // Frequency map of Y handles duplicates accurately in O(m)
        Map<Integer, Integer> freqY = new HashMap<>();
        for (int num : y) {
            freqY.put(num, freqY.getOrDefault(num, 0) + 1);
        }

        List<String> pairs = new ArrayList<>();
        for (int a : x) {
            int plus = a + value;
            int countPlus = freqY.getOrDefault(plus, 0);
            for (int c = 0; c < countPlus; c++) {
                pairs.add("(" + a + "," + plus + ")");
            }

            // Avoid printing duplicate pairs when value == 0
            if (value != 0) {
                int minus = a - value;
                int countMinus = freqY.getOrDefault(minus, 0);
                for (int c = 0; c < countMinus; c++) {
                    pairs.add("(" + a + "," + minus + ")");
                }
            }
        }

        if (pairs.isEmpty()) {
            System.out.println("No pairs found.");
        } else {
            System.out.println("Output: " + String.join(", ", pairs));
        }
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        System.out.print("Enter VALUE: ");
        int value = sc.nextInt();

        System.out.print("Enter size of X: ");
        int n = sc.nextInt();
        int[] x = new int[n];
        System.out.println("Enter elements of X:");
        for (int i = 0; i < n; i++) x[i] = sc.nextInt();

        System.out.print("Enter size of Y: ");
        int m = sc.nextInt();
        int[] y = new int[m];
        System.out.println("Enter elements of Y:");
        for (int i = 0; i < m; i++) y[i] = sc.nextInt();

        findPairs(x, y, value);
        sc.close();
    }
}`,
    pythonCode: `from collections import Counter

def find_pairs(x, y, value):
    if value < 0:
        return []
    freq_y = Counter(y)
    pairs = []
    for a in x:
        for _ in range(freq_y.get(a + value, 0)):
            pairs.append(f"({a},{a + value})")
        if value != 0:
            for _ in range(freq_y.get(a - value, 0)):
                pairs.append(f"({a},{a - value})")
    return pairs

value = int(input("Enter VALUE: "))
x = list(map(int, input("Enter X: ").split()))
y = list(map(int, input("Enter Y: ").split()))
print("Output:", ", ".join(find_pairs(x, y, value)) or "No pairs found.")`,
    pseudocode: `ALGORITHM FindDiffPairs(X, Y, VALUE)
1. Build frequency map freqY from all elements of Y
2. FOR each a in X:
     IF (a + VALUE) in freqY: output (a, a + VALUE) freqY[a + VALUE] times
     IF VALUE != 0 AND (a - VALUE) in freqY: output (a, a - VALUE) freqY[a - VALUE] times`,
    viva: [
      {
        question: 'Why check both a + VALUE and a - VALUE?',
        answer: 'Because |X[i] - Y[j]| = VALUE expands to two cases: Y[j] = X[i] + VALUE or Y[j] = X[i] - VALUE.',
      },
      {
        question: 'Why guard with if (value != 0) on the second check?',
        answer: 'When VALUE is 0, a + 0 and a - 0 are identical, so omitting the guard would print every matching pair twice.',
      },
      {
        question: 'Compare brute force vs HashMap time complexity.',
        answer: 'Brute force nested loops take O(n × m). A HashMap reduces it to O(n + m) expected time using O(m) extra space.',
      },
    ],
  },
  {
    id: 'p4-q2',
    paperId: 4,
    number: 2,
    algorithmKey: 'kth-smallest-heap',
    title: 'Kth Smallest Element Using Min-Heap',
    shortTitle: 'Kth smallest (heap)',
    co: 'CO2',
    ll: 'L3',
    marks: 5,
    prompt: 'Write a program in JAVA to find the kth smallest element from a given list of n integers. Use the concept of CREATE-HEAP/BUILD-HEAP and DELETE-ELEMENT from Heap.',
    sampleCases: [
      {
        label: 'Sample Case',
        input: '3, 2, 7, 4, 6, 5, 8 and k = 3',
        expected: '4',
      },
    ],
    timeComplexity: 'O(n + k log n)',
    spaceComplexity: 'O(1) extra',
    approachSummary:
      'Construct a min-heap from the input array using BUILD-MIN-HEAP in O(n) time. Perform Delete-Min (extract root, replace with last element, sift down) k times; the kth extracted element is the kth smallest.',
    inputHint: 'Integers and k (1-based)',
    inputPresets: [
      { label: 'Paper Example (k=3)', values: { array: '3, 2, 7, 4, 6, 5, 8', k: '3' } },
      { label: 'Smallest (k=1)', values: { array: '3, 2, 7, 4, 6, 5, 8', k: '1' } },
      { label: '5th Smallest', values: { array: '12, 5, 9, 1, 7, 3, 11', k: '5' } },
    ],
    javaCode: `import java.util.Scanner;

public class KthSmallestHeap {
    static void swap(int[] heap, int i, int j) {
        int temp = heap[i];
        heap[i] = heap[j];
        heap[j] = temp;
    }

    static void heapifyDown(int[] heap, int size, int i) {
        int smallest = i;
        int left = 2 * i + 1;
        int right = 2 * i + 2;

        if (left < size && heap[left] < heap[smallest]) smallest = left;
        if (right < size && heap[right] < heap[smallest]) smallest = right;

        if (smallest != i) {
            swap(heap, i, smallest);
            heapifyDown(heap, size, smallest);
        }
    }

    // BUILD-MIN-HEAP in O(n)
    static void buildMinHeap(int[] heap, int size) {
        for (int i = size / 2 - 1; i >= 0; i--) {
            heapifyDown(heap, size, i);
        }
    }

    // DELETE-ELEMENT (extract min root) in O(log n)
    static int deleteMin(int[] heap, int size) {
        int minVal = heap[0];
        heap[0] = heap[size - 1];
        heapifyDown(heap, size - 1, 0);
        return minVal;
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        System.out.print("Enter number of elements: ");
        int n = sc.nextInt();
        int[] heap = new int[n];

        System.out.println("Enter " + n + " integers:");
        for (int i = 0; i < n; i++) {
            heap[i] = sc.nextInt();
        }

        System.out.print("Enter k: ");
        int k = sc.nextInt();

        if (k < 1 || k > n) {
            System.out.println("Invalid k. Must be between 1 and " + n + ".");
            sc.close();
            return;
        }

        buildMinHeap(heap, n);
        int size = n;
        int kthSmallest = 0;

        for (int i = 0; i < k; i++) {
            kthSmallest = deleteMin(heap, size);
            size--;
        }

        System.out.println("Output: " + kthSmallest);
        sc.close();
    }
}`,
    pythonCode: `def heapify_down(heap, size, i):
    smallest = i
    l, r = 2 * i + 1, 2 * i + 2
    if l < size and heap[l] < heap[smallest]:
        smallest = l
    if r < size and heap[r] < heap[smallest]:
        smallest = r
    if smallest != i:
        heap[i], heap[smallest] = heap[smallest], heap[i]
        heapify_down(heap, size, smallest)

def build_min_heap(heap):
    for i in range(len(heap) // 2 - 1, -1, -1):
        heapify_down(heap, len(heap), i)

def kth_smallest(arr, k):
    heap = arr[:]
    build_min_heap(heap)
    size = len(heap)
    val = None
    for _ in range(k):
        val = heap[0]
        heap[0] = heap[size - 1]
        size -= 1
        heapify_down(heap, size, 0)
    return val

arr = list(map(int, input("Enter elements: ").split()))
k = int(input("Enter k: "))
print("Output:", kth_smallest(arr, k))`,
    pseudocode: `ALGORITHM KthSmallest(A[0..n-1], k)
1. BUILD-MIN-HEAP(A, n)          // O(n)
2. size ← n
3. FOR step ← 1 TO k:            // O(k log n)
     minVal ← A[0]
     A[0] ← A[size - 1]
     size ← size - 1
     HeapifyDown(A, size, 0)
4. RETURN minVal`,
    viva: [
      {
        question: 'What is the only code difference between Kth Smallest and Kth Largest using a heap?',
        answer: 'For Kth Smallest we use a Min-Heap (children >= parent, compare < in heapifyDown). For Kth Largest we use a Max-Heap (children <= parent, compare > in heapifyDown).',
      },
      {
        question: 'For a 0-based array heap, what are the child and parent formulas?',
        answer: 'Left child = 2i + 1, Right child = 2i + 2, Parent = ⌊(i - 1) / 2⌋.',
      },
      {
        question: 'How does Min-Heap extraction compare to Quickselect?',
        answer: 'Quickselect averages O(n) but has O(n²) worst case. Min-Heap extraction guarantees O(n + k log n) worst case cleanly with no pivot risk.',
      },
    ],
  },
  {
    id: 'p4-q3',
    paperId: 4,
    number: 3,
    algorithmKey: 'pair-sum-remaining',
    title: 'Pair Sum Equals Remaining Elements Sum',
    shortTitle: 'Pair sum = rest',
    co: 'CO2',
    ll: 'L3',
    marks: 5,
    prompt: 'Given an array of integers, write a program to determine whether there exists a pair of distinct elements whose sum is equal to the sum of all the remaining elements in the array.',
    sampleCases: [
      { label: 'Case 1', input: '4, 8, 1, 2, 16, 15', expected: 'YES (8, 15)' },
      { label: 'Case 2', input: '1, 2, 3, 4, 5', expected: 'No' },
    ],
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(n)',
    approachSummary:
      'If a + b = (totalSum - a - b), then 2(a + b) = totalSum. Therefore totalSum must be even, and the target pair sum is totalSum / 2. Use a HashSet while scanning to find a pair (complement, x) summing to totalSum / 2 in O(n) time.',
    inputHint: 'Comma-separated integers',
    inputPresets: [
      { label: 'Paper Case 1 (YES)', values: { array: '4, 8, 1, 2, 16, 15' } },
      { label: 'Paper Case 2 (No)', values: { array: '1, 2, 3, 4, 5' } },
      { label: 'Even Sum, No Pair', values: { array: '1, 1, 1, 1, 10' } },
      { label: 'Negative Numbers', values: { array: '-4, 10, 2, 6, 8' } },
    ],
    javaCode: `import java.util.HashSet;
import java.util.Scanner;
import java.util.Set;

public class PairSumEqualsRemaining {
    static void checkPair(int[] arr) {
        if (arr.length < 2) {
            System.out.println("No");
            return;
        }

        long totalSum = 0;
        for (int num : arr) {
            totalSum += num;
        }

        // totalSum = pairSum + remainingSum = 2 * pairSum -> must be even
        if (Math.abs(totalSum % 2) != 0) {
            System.out.println("No");
            return;
        }

        long target = totalSum / 2;
        Set<Long> seen = new HashSet<>();

        for (int x : arr) {
            long need = target - x;
            if (seen.contains(need)) {
                System.out.println("YES (" + need + ", " + x + ")");
                return;
            }
            seen.add((long) x);
        }

        System.out.println("No");
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        System.out.print("Enter number of elements: ");
        int n = sc.nextInt();
        int[] arr = new int[n];
        System.out.println("Enter " + n + " integers:");
        for (int i = 0; i < n; i++) {
            arr[i] = sc.nextInt();
        }

        checkPair(arr);
        sc.close();
    }
}`,
    pythonCode: `def check_pair(arr):
    if len(arr) < 2:
        return "No"
    total = sum(arr)
    if total % 2 != 0:
        return "No"
    target = total // 2
    seen = set()
    for x in arr:
        need = target - x
        if need in seen:
            return f"YES ({need}, {x})"
        seen.add(x)
    return "No"

arr = list(map(int, input("Enter elements: ").split()))
print(check_pair(arr))`,
    pseudocode: `ALGORITHM PairSumEqualsRest(A[0..n-1])
1. totalSum ← sum of all elements in A
2. IF totalSum is odd: RETURN "No"
3. target ← totalSum / 2
4. seen ← empty HashSet
5. FOR each x in A:
     need ← target - x
     IF need in seen: RETURN "YES (" + need + ", " + x + ")"
     Add x to seen
6. RETURN "No"`,
    viva: [
      {
        question: 'Why do we immediately print "No" if totalSum is odd?',
        answer: 'Because if pairSum equals remainingSum, then totalSum = 2 × pairSum. An odd integer cannot be twice any integer.',
      },
      {
        question: 'Why add x to the HashSet AFTER checking if need is in seen?',
        answer: 'That guarantees the two elements come from distinct indices — an element can never pair with itself (e.g., 10 + 10 when 10 appears only once).',
      },
      {
        question: 'Why is totalSum stored as a long in Java?',
        answer: 'Summing many large int values can overflow 32-bit int. Using long prevents silent overflow.',
      },
    ],
  },
];
