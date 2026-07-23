export const fallbackQuestions = [
  {
    question: 'What will this code print?',
    codeSnippet: "console.log(typeof null);",
    options: ['"object"', '"null"', '"undefined"', '"number"'],
    correctIndex: 0,
    explanation: '`typeof null` famously returns "object" — a long-standing JavaScript quirk.'
  },
  {
    question: 'Which data structure uses LIFO (Last In, First Out) ordering?',
    codeSnippet: '',
    options: ['Queue', 'Stack', 'Linked list', 'Priority queue'],
    correctIndex: 1,
    explanation: 'A stack pops the most recently pushed item first — Last In, First Out.'
  },
  {
    question: 'What is the time complexity of binary search on a sorted array of n elements?',
    codeSnippet: '',
    options: ['O(n)', 'O(n log n)', 'O(log n)', 'O(1)'],
    correctIndex: 2,
    explanation: 'Binary search halves the search space each step, giving O(log n).'
  },
  {
    question: 'In Python, what does this expression evaluate to?',
    codeSnippet: '[x for x in range(5) if x % 2 == 0]',
    options: ['[0, 2, 4]', '[1, 3]', '[0, 1, 2, 3, 4]', 'SyntaxError'],
    correctIndex: 0,
    explanation: 'The list comprehension keeps only even numbers from 0 to 4: 0, 2, 4.'
  },
  {
    question: 'Which HTTP status code means "Not Found"?',
    codeSnippet: '',
    options: ['200', '301', '404', '500'],
    correctIndex: 2,
    explanation: '404 Not Found indicates the server could not find the requested resource.'
  },
  {
    question: 'What does SQL\'s GROUP BY clause do?',
    codeSnippet: '',
    options: [
      'Sorts rows alphabetically',
      'Combines rows sharing a value into summary rows',
      'Removes duplicate rows',
      'Joins two tables together'
    ],
    correctIndex: 1,
    explanation: 'GROUP BY aggregates rows with matching values, usually paired with functions like COUNT or SUM.'
  },
  {
    question: 'What will `x` equal after this runs?',
    codeSnippet: 'let x = 1;\nx += "1";',
    options: ['2', '"11"', 'NaN', 'Error'],
    correctIndex: 1,
    explanation: 'The `+` operator coerces 1 to a string when the other operand is a string, giving "11".'
  },
  {
    question: 'Which sorting algorithm has the best average-case time complexity?',
    codeSnippet: '',
    options: ['Bubble sort — O(n^2)', 'Selection sort — O(n^2)', 'Merge sort — O(n log n)', 'Insertion sort — O(n^2)'],
    correctIndex: 2,
    explanation: 'Merge sort consistently runs in O(n log n), better than the quadratic options listed.'
  },
  {
    question: 'What does the acronym REST stand for in "REST API"?',
    codeSnippet: '',
    options: [
      'Remote Execution State Transfer',
      'Representational State Transfer',
      'Reliable Endpoint Service Transport',
      'Recursive State Transformation'
    ],
    correctIndex: 1,
    explanation: 'REST stands for Representational State Transfer, an architectural style for web APIs.'
  },
  {
    question: 'In Git, what does `git rebase` primarily do?',
    codeSnippet: '',
    options: [
      'Deletes a branch permanently',
      'Replays commits on top of another base commit',
      'Merges two branches with a merge commit',
      'Reverts the last commit'
    ],
    correctIndex: 1,
    explanation: 'Rebase moves or "replays" a sequence of commits onto a new base commit, producing a linear history.'
  },
  {
    question: 'What is the output of this Python code?',
    codeSnippet: 'print(3 // 2)',
    options: ['1.5', '1', '2', 'TypeError'],
    correctIndex: 1,
    explanation: '`//` is floor (integer) division in Python, so 3 // 2 = 1.'
  },
  {
    question: 'Which of these is NOT a JavaScript primitive type?',
    codeSnippet: '',
    options: ['string', 'symbol', 'array', 'boolean'],
    correctIndex: 2,
    explanation: 'Arrays are objects in JavaScript, not primitives. The primitives include string, number, boolean, symbol, null, undefined, and bigint.'
  },
  {
    question: 'What does Big-O notation describe?',
    codeSnippet: '',
    options: [
      'The exact runtime of an algorithm in seconds',
      'How an algorithm\'s resource usage grows as input size grows',
      'The number of lines of code in a program',
      'The memory address layout of a program'
    ],
    correctIndex: 1,
    explanation: 'Big-O describes the growth rate of time or space usage relative to input size, in the worst case.'
  },
  {
    question: 'What is a "race condition"?',
    codeSnippet: '',
    options: [
      'When two CPUs compete for the fastest clock speed',
      'A bug from timing-dependent behavior when multiple operations access shared state',
      'A memory leak caused by unclosed file handles',
      'An infinite loop caused by recursive function calls'
    ],
    correctIndex: 1,
    explanation: 'Race conditions occur when the outcome depends on the unpredictable timing/order of concurrent operations.'
  },
  {
    question: 'In CSS, which property controls the space between an element\'s content and its border?',
    codeSnippet: '',
    options: ['margin', 'padding', 'gap', 'border-spacing'],
    correctIndex: 1,
    explanation: 'Padding is the space inside an element, between its content and its border.'
  },
  {
    question: 'What does this snippet log?',
    codeSnippet: 'console.log([1, 2, 3].map(String));',
    options: ["['1', '2', '3']", '[1, 2, 3]', "'1,2,3'", 'TypeError'],
    correctIndex: 0,
    explanation: '`.map(String)` calls String() on each element, converting numbers to strings.'
  },
  {
    question: 'Which of these best describes a "hash collision"?',
    codeSnippet: '',
    options: [
      'Two different keys producing the same hash value',
      'A hash function that runs too slowly',
      'A duplicate value inside an array',
      'A corrupted hash table file'
    ],
    correctIndex: 0,
    explanation: 'A collision happens when a hash function maps two distinct keys to the same bucket/index.'
  },
  {
    question: 'What is the primary purpose of a `.gitignore` file?',
    codeSnippet: '',
    options: [
      'To list files Git should never track or commit',
      'To store commit messages',
      'To configure remote repository URLs',
      'To define merge conflict resolution rules'
    ],
    correctIndex: 0,
    explanation: '.gitignore tells Git which files/folders to exclude from version control, like build output or node_modules.'
  }
];

