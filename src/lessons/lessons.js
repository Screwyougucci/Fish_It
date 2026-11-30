export const TRACKS = [
  { id: "python", name: "Python", symbol: "Py", color: "#75B9E7", description: "Start programming with a beginner-friendly language." },
  { id: "html", name: "HTML", symbol: "</>", color: "#F18B55", description: "Build the structure of websites." },
  { id: "css", name: "CSS", symbol: "#", color: "#8D9BFF", description: "Style pages and create layouts." },
  { id: "javascript", name: "JavaScript", symbol: "JS", color: "#E8D65B", description: "Make websites interactive." },
  { id: "go", name: "Go", symbol: "Go", color: "#70D5D5", description: "Learn a fast, practical programming language." },
  { id: "ruby", name: "Ruby", symbol: "Rb", color: "#E87878", description: "Write expressive, readable programs." },
  { id: "rust", name: "Rust", symbol: "Rs", color: "#D9A16D", description: "Learn safe and efficient systems programming." },
  { id: "cybersecurity", name: "Cybersecurity", symbol: "盾", color: "#83D68B", description: "Learn defensive security and safe testing." }
];

export const LESSONS = {
  python: [{
    id: "python-hello",
    title: "Hello, Python",
    level: "Beginner",
    explanation: "Programs can display messages. In Python, print() sends text to the output.",
    task: "Print the exact message: Hello, Fish_It.",
    starterCode: 'print("Hello, Fish_It.")',
    expectedOutput: "Hello, Fish_It.",
    quiz: { question: "Which Python function displays text?", options: ["show()", "print()", "echo()", "write()"], answer: 1, correctMessage: "Exactly! print() displays output.", incorrectMessage: "Not quite. Python uses print() to display output." }
  }],
  html: [{
    id: "html-hello",
    title: "Your First HTML Page",
    level: "Beginner",
    explanation: "HTML describes the structure of a web page. Most elements use an opening tag and a closing tag.",
    task: "Create a heading that says Hello, Fish_It.",
    starterCode: "<h1>Hello, Fish_It.</h1>",
    expectedOutput: "Hello, Fish_It.",
    quiz: { question: "Which tag creates the largest standard heading?", options: ["<p>", "<h1>", "<head>", "<title>"], answer: 1, correctMessage: "Correct! <h1> is the top-level heading.", incorrectMessage: "Try again. The largest standard heading uses h1." }
  }],
  css: [{
    id: "css-hello",
    title: "Your First Style",
    level: "Beginner",
    explanation: "CSS changes how HTML elements look. A rule contains a selector and declarations.",
    task: "Set the text color to green.",
    starterCode: "h1 {\n  color: green;\n}",
    expectedOutput: "color: green;",
    quiz: { question: "What does CSS stand for?", options: ["Computer Style Syntax", "Cascading Style Sheets", "Creative Site System", "Colorful Style Setup"], answer: 1, correctMessage: "Correct! CSS means Cascading Style Sheets.", incorrectMessage: "CSS means Cascading Style Sheets." }
  }],
  javascript: [{
    id: "javascript-hello",
    title: "Hello, JavaScript",
    level: "Beginner",
    explanation: "JavaScript can run instructions in a browser or other JavaScript environment. console.log() writes a message to the console.",
    task: "Print the exact message: Hello, Fish_It.",
    starterCode: 'console.log("Hello, Fish_It.");',
    expectedOutput: "Hello, Fish_It.",
    quiz: { question: "Which command writes a message to the JavaScript console?", options: ["print()", "console.log()", "echo()", "message()"], answer: 1, correctMessage: "Correct! console.log() writes to the console.", incorrectMessage: "The correct command is console.log()." }
  }],
  go: [{
    id: "go-hello",
    title: "Hello, Go",
    level: "Beginner",
    explanation: "Go programs start running in package main. The fmt package provides functions for formatted input and output.",
    task: "Complete the program so it prints Hello, Fish_It.",
    starterCode: 'package main\n\nimport "fmt"\n\nfunc main() {\n    fmt.Println("Hello, Fish_It.")\n}',
    expectedOutput: "Hello, Fish_It.",
    quiz: { question: "Which package is commonly used to print text in Go?", options: ["text", "fmt", "console", "print"], answer: 1, correctMessage: "Correct! fmt provides formatted I/O.", incorrectMessage: "Go commonly uses the fmt package for printing." }
  }],
  ruby: [{
    id: "ruby-hello",
    title: "Hello, Ruby",
    level: "Beginner",
    explanation: "Ruby is designed to be readable. The puts method prints text and adds a new line.",
    task: "Print the exact message: Hello, Fish_It.",
    starterCode: 'puts "Hello, Fish_It."',
    expectedOutput: "Hello, Fish_It.",
    quiz: { question: "Which Ruby line prints hi?", options: ['puts "hi"', 'printLine("hi")', 'echo "hi"', 'say("hi")'], answer: 0, correctMessage: "Correct! puts prints the text.", incorrectMessage: 'Use puts "hi" to print hi in Ruby.' }
  }],
  rust: [{
    id: "rust-hello",
    title: "Hello, Rust",
    level: "Beginner",
    explanation: "A basic Rust program starts in the main function. println! prints text followed by a new line. The exclamation mark means println! is a macro.",
    task: "Print the exact message: Hello, Fish_It.",
    starterCode: 'fn main() {\n    println!("Hello, Fish_It.");\n}',
    expectedOutput: "Hello, Fish_It.",
    quiz: { question: "Why does println have an exclamation mark in Rust?", options: ["It is a comment", "It is a macro", "It is a variable", "It ends the program"], answer: 1, correctMessage: "Correct! println! is a Rust macro.", incorrectMessage: "The exclamation mark indicates that println! is a macro." }
  }],
  cybersecurity: [{
    id: "cybersecurity-basics",
    title: "Think Like a Defender",
    level: "Beginner",
    explanation: "Cybersecurity starts by protecting systems you own or have permission to test. A strong first habit is checking links before opening them.",
    task: "Choose the safest response to an unexpected link.",
    starterCode: "// Security habit: verify the sender and destination before opening a link.",
    expectedOutput: "verify",
    quiz: { question: "You receive an unexpected link asking you to sign in. What should you do first?", options: ["Open it immediately", "Forward it to everyone", "Verify the sender and destination independently", "Enter a random password"], answer: 2, correctMessage: "Good security thinking! Verify links through a trusted channel.", incorrectMessage: "Verify the sender and destination independently before opening unexpected links." }
  }]
};
