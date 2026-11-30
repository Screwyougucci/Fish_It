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


// Additional short lessons expand each track into a guided learning path.
LESSONS.python.push(
  { id:"python-variables", title:"Save Your First Value", level:"Beginner", explanation:"A variable gives a value a name. Use = to assign a value.", task:"Create a variable called name and print it.", starterCode:"name = \"Fish_It\"\nprint(name)", expectedOutput:"Fish_It", quiz:{ question:"Which symbol assigns a value in Python?", options:["==","=","=>",":"], answer:1, correctMessage:"Correct! Nice work.", incorrectMessage:"Not quite. Review the explanation and try again." } },
  { id:"python-math", title:"Make Python Do the Math", level:"Beginner", explanation:"Python can calculate with numbers. The + operator adds values.", task:"Print the result of 7 + 5.", starterCode:"print(7 + 5)", expectedOutput:"12", quiz:{ question:"What does 7 + 5 evaluate to?", options:["12","75","2","35"], answer:0, correctMessage:"Correct! Nice work.", incorrectMessage:"Not quite. Review the explanation and try again." } }
);
LESSONS.html.push(
  { id:"html-paragraph", title:"Add a Paragraph", level:"Beginner", explanation:"The p element represents a paragraph of text.", task:"Write a paragraph that says I am learning to code.", starterCode:"<p>I am learning to code.</p>", expectedOutput:"I am learning to code.", quiz:{ question:"Which HTML element is used for a paragraph?", options:["<p>","<img>","<br>","<main>"], answer:0, correctMessage:"Correct! Nice work.", incorrectMessage:"Not quite. Review the explanation and try again." } },
  { id:"html-links", title:"Connect a Link", level:"Beginner", explanation:"The anchor element creates a link. Its href attribute contains the destination URL.", task:"Create a link to example.com.", starterCode:"<a href=\"https://example.com\">Visit example</a>", expectedOutput:"Visit example", quiz:{ question:"Which attribute tells an anchor where to go?", options:["src","href","alt","class"], answer:1, correctMessage:"Correct! Nice work.", incorrectMessage:"Not quite. Review the explanation and try again." } }
);
LESSONS.css.push(
  { id:"css-background", title:"Paint the Background", level:"Beginner", explanation:"The background-color property sets an element's background color.", task:"Give the page a black background.", starterCode:"body {\n  background-color: black;\n}", expectedOutput:"background-color: black;", quiz:{ question:"Which CSS property changes an element's background?", options:["color","background-color","font-style","border"], answer:1, correctMessage:"Correct! Nice work.", incorrectMessage:"Not quite. Review the explanation and try again." } },
  { id:"css-spacing", title:"Make Some Space", level:"Beginner", explanation:"Padding adds space inside an element's border. Margin adds space outside it.", task:"Add 16 pixels of padding to a card.", starterCode:".card {\n  padding: 16px;\n}", expectedOutput:"padding: 16px;", quiz:{ question:"Which property adds space inside an element's border?", options:["margin","padding","gap","outline"], answer:1, correctMessage:"Correct! Nice work.", incorrectMessage:"Not quite. Review the explanation and try again." } }
);
LESSONS.javascript.push(
  { id:"javascript-variables", title:"Meet Your First Variable", level:"Beginner", explanation:"Use const when a variable should not be reassigned.", task:"Create a const named language and print it.", starterCode:"const language = \"JavaScript\";\nconsole.log(language);", expectedOutput:"JavaScript", quiz:{ question:"Which keyword declares a variable that cannot be reassigned?", options:["let","const","varies","static"], answer:1, correctMessage:"Correct! Nice work.", incorrectMessage:"Not quite. Review the explanation and try again." } },
  { id:"javascript-functions", title:"Make a Reusable Function", level:"Beginner", explanation:"A function stores reusable instructions. Call it using its name and parentheses.", task:"Create and call a function that logs Hello, coder!", starterCode:"function greet() {\n  console.log(\"Hello, coder!\");\n}\ngreet();", expectedOutput:"Hello, coder!", quiz:{ question:"How do you call a function named greet?", options:["run greet","greet()","function greet","call.greet"], answer:1, correctMessage:"Correct! Nice work.", incorrectMessage:"Not quite. Review the explanation and try again." } }
);
LESSONS.go.push(
  { id:"go-variables", title:"Name a Value", level:"Beginner", explanation:"Go uses := inside a function to declare and initialize a variable.", task:"Create a message variable and print it.", starterCode:"package main\nimport \"fmt\"\nfunc main() {\n message := \"Go is fun\"\n fmt.Println(message)\n}", expectedOutput:"Go is fun", quiz:{ question:"What does := do in Go?", options:["Declares and initializes a variable","Compares two values","Ends a function","Imports a package"], answer:0, correctMessage:"Correct! Nice work.", incorrectMessage:"Not quite. Review the explanation and try again." } },
  { id:"go-functions", title:"Write a Go Function", level:"Beginner", explanation:"Functions package reusable instructions. A declaration begins with func.", task:"Call a function that prints Ready to Go.", starterCode:"package main\nimport \"fmt\"\nfunc greet() { fmt.Println(\"Ready to Go\") }\nfunc main() { greet() }", expectedOutput:"Ready to Go", quiz:{ question:"Which keyword starts a function declaration in Go?", options:["function","def","func","fn"], answer:2, correctMessage:"Correct! Nice work.", incorrectMessage:"Not quite. Review the explanation and try again." } }
);
LESSONS.ruby.push(
  { id:"ruby-variables", title:"Give a Value a Name", level:"Beginner", explanation:"Ruby variables can hold values. A local variable name usually starts with a lowercase letter.", task:"Store Fish_It in app and print it.", starterCode:"app = \"Fish_It\"\nputs app", expectedOutput:"Fish_It", quiz:{ question:"Which line assigns Fish_It to a local variable?", options:["app = \"Fish_It\"","let app = \"Fish_It\"","var app: \"Fish_It\"","app == \"Fish_It\""], answer:0, correctMessage:"Correct! Nice work.", incorrectMessage:"Not quite. Review the explanation and try again." } },
  { id:"ruby-methods", title:"Create a Method", level:"Beginner", explanation:"Methods package reusable behavior. Define one with def and finish it with end.", task:"Create and call a method that prints Keep learning!", starterCode:"def cheer\n  puts \"Keep learning!\"\nend\ncheer", expectedOutput:"Keep learning!", quiz:{ question:"Which keyword begins a Ruby method definition?", options:["func","def","method","begin"], answer:1, correctMessage:"Correct! Nice work.", incorrectMessage:"Not quite. Review the explanation and try again." } }
);
LESSONS.rust.push(
  { id:"rust-variables", title:"Bind a Value", level:"Beginner", explanation:"Rust uses let to create a variable binding. Bindings are immutable by default.", task:"Create a variable named language and print Rust.", starterCode:"fn main() {\n let language = \"Rust\";\n println!(\"{}\", language);\n}", expectedOutput:"Rust", quiz:{ question:"Are Rust let bindings immutable by default?", options:["Yes","No","Only in functions","Only for numbers"], answer:0, correctMessage:"Correct! Nice work.", incorrectMessage:"Not quite. Review the explanation and try again." } },
  { id:"rust-formatting", title:"Format Your Message", level:"Beginner", explanation:"println! supports placeholders such as {}. Values are supplied after the format string.", task:"Print Hello, Rust! using a placeholder.", starterCode:"fn main() {\n let name = \"Rust\";\n println!(\"Hello, {}!\", name);\n}", expectedOutput:"Hello, Rust!", quiz:{ question:"What does {} do in a println! format string?", options:["Starts a comment","Marks a value placeholder","Declares a function","Ends a string"], answer:1, correctMessage:"Correct! Nice work.", incorrectMessage:"Not quite. Review the explanation and try again." } }
);
LESSONS.cybersecurity.push(
  { id:"cybersecurity-phishing", title:"Spot the Phishing Clues", level:"Beginner", explanation:"Phishing messages try to trick people into revealing information. Urgency, unexpected attachments, mismatched links, and requests for passwords are warning signs.", task:"Verify unexpected messages before taking action.", starterCode:"// Check the sender.\n// Inspect the real link destination.\n// Verify using a trusted channel.", expectedOutput:"verify", quiz:{ question:"Which is a common phishing warning sign?", options:["A known app update you initiated","An unexpected message demanding an urgent password reset","A saved bookmark","A message you expected from a verified contact"], answer:1, correctMessage:"Correct! Nice work.", incorrectMessage:"Not quite. Review the explanation and try again." } },
  { id:"cybersecurity-passwords", title:"Build Stronger Password Habits", level:"Beginner", explanation:"Use a unique password for every account. A password manager can generate and store strong passwords.", task:"Choose the safest account habit.", starterCode:"// Use unique passwords.\n// Enable multi-factor authentication.", expectedOutput:"unique", quiz:{ question:"What is the safest password habit?", options:["Reuse one password everywhere","Share passwords with friends","Use a unique password for each account","Use your birthday"], answer:2, correctMessage:"Correct! Nice work.", incorrectMessage:"Not quite. Review the explanation and try again." } }
);
