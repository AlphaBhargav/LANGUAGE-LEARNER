
const compilerHTML = `
<div class="compiler-widget">

    <button id="compilerButton" class="compiler-button">
        ⌨ Online Compiler
    </button>

    <div id="compilerWindow" class="compiler-window">

        <div class="compiler-header">
            <h3>⚡ Code Studio</h3>

            <div class="compiler-header-actions">
                <button id="fullscreenCompiler" title="Full Screen">⛶</button>
                <button id="closeCompiler" title="Close">✕</button>
            </div>
        </div>

        <select id="compilerLanguage">
            <option>Loading languages...</option>
        </select>

        <div class="compiler-toolbar">
            <button id="templateCompiler">📄 Template</button>
            <button id="clearCompiler">🧹 Clear Code</button>
            <button id="downloadCompiler">⬇ Download</button>
        </div>

        <textarea id="compilerCode"
            spellcheck="false"
            placeholder="Write your code here..."></textarea>

        <textarea id="compilerInput"
            placeholder="Program input (optional)"></textarea>

        <div class="compiler-run-toolbar">
            <button id="runCompiler">▶ Run Code</button>
            <button id="previewCompiler">🌐 HTML Preview</button>
            <button id="clearOutputCompiler">🗑 Clear Output</button>
        </div>

        <div class="compiler-output">
            <h4>Output / Console</h4>
            <pre id="compilerResult">Ready to code!</pre>
        </div>

        <div id="previewArea" class="compiler-preview-area">
            <h4>Live Preview</h4>
            <iframe id="compilerPreview"
                title="HTML Live Preview"
                sandbox="allow-scripts"
                srcdoc="<h2 style='font-family:Arial'>Preview will appear here</h2>">
            </iframe>
        </div>

    </div>
</div>
`;

document.body.insertAdjacentHTML("beforeend", compilerHTML);


// ELEMENTS

const compilerButton = document.getElementById("compilerButton");
const compilerWindow = document.getElementById("compilerWindow");
const closeCompiler = document.getElementById("closeCompiler");

const fullscreenButton = document.getElementById("fullscreenCompiler");

const languageSelect = document.getElementById("compilerLanguage");
const codeInput = document.getElementById("compilerCode");
const programInput = document.getElementById("compilerInput");

const runButton = document.getElementById("runCompiler");
const templateButton = document.getElementById("templateCompiler");
const clearButton = document.getElementById("clearCompiler");
const downloadButton = document.getElementById("downloadCompiler");
const clearOutputButton = document.getElementById("clearOutputCompiler");

const previewButton = document.getElementById("previewCompiler");
const previewArea = document.getElementById("previewArea");
const previewFrame = document.getElementById("compilerPreview");

const resultBox = document.getElementById("compilerResult");


// JUDGE0 API

const API = "https://ce.judge0.com";


// LANGUAGE MAPPING

const pageLanguageMap = {

    "python": "python",
    "java": "java",
    "c": "c (",
    "cpp": "c++",

    "html": null,
    "css": null,

    "javascript": "javascript",
    "ruby": "ruby",
    "php": "php",
    "sql": "sql",

    "mysql": null,
    "csharp": "c#",

    "go": "go",
    "kotlin": "kotlin",
    "swift": "swift",
    "typescript": "typescript",
    "rust": "rust",

    "postgresql": null,
    "mongodb": null,

    "r": "r ("

};


// CODE TEMPLATES

const codeTemplates = {

    "python": `print("Hello, World!")

name = input("Enter your name: ")
print("Welcome", name)`,

    "java": `import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);

        System.out.println("Hello, World!");

        sc.close();
    }
}`,

    "c": `#include <stdio.h>

int main() {
    printf("Hello, World!\\n");
    return 0;
}`,

    "cpp": `#include <iostream>
using namespace std;

int main() {
    cout << "Hello, World!" << endl;
    return 0;
}`,

    "javascript": `console.log("Hello, World!");

let name = "Student";
console.log("Welcome " + name);`,

    "html": `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <title>My Webpage</title>
</head>
<body>
    <h1>Hello, World!</h1>
    <p>Welcome to Language Learner.</p>
    <button onclick="alert('Hello!')">Click Me</button>
</body>
</html>`,

    "css": `body {
    background: #0f172a;
    color: #38bdf8;
    font-family: Arial, sans-serif;
    text-align: center;
}

h1 {
    margin-top: 50px;
}`,

    "ruby": `puts "Hello, World!"`,

    "php": `<?php
echo "Hello, World!";
?>`,

    "sql": `CREATE TABLE students (
    id INT,
    name VARCHAR(50)
);

INSERT INTO students VALUES (1, 'Student');

SELECT * FROM students;`,

    "csharp": `using System;

class Program {
    static void Main() {
        Console.WriteLine("Hello, World!");
    }
}`,

    "go": `package main

import "fmt"

func main() {
    fmt.Println("Hello, World!")
}`,

    "kotlin": `fun main() {
    println("Hello, World!")
}`,

    "swift": `print("Hello, World!")`,

    "typescript": `let message: string = "Hello, World!";
console.log(message);`,

    "rust": `fn main() {
    println!("Hello, World!");
}`,

    "r": `print("Hello, World!")`

};


// FILE EXTENSIONS

const fileExtensions = {

    "python": "py",
    "java": "java",
    "c": "c",
    "cpp": "cpp",
    "javascript": "js",
    "html": "html",
    "css": "css",
    "ruby": "rb",
    "php": "php",
    "sql": "sql",
    "mysql": "sql",
    "postgresql": "sql",
    "csharp": "cs",
    "go": "go",
    "kotlin": "kt",
    "swift": "swift",
    "typescript": "ts",
    "rust": "rs",
    "r": "r",
    "mongodb": "js"

};


// GET CURRENT LANGUAGE

function getCurrentLanguage() {

    const selectedOption =
        languageSelect.options[languageSelect.selectedIndex];

    if (!selectedOption) {
        return "";
    }

    const name = selectedOption.textContent.toLowerCase();

    if (name.includes("c++")) return "cpp";
    if (name.includes("c#")) return "csharp";
    if (name.includes("javascript")) return "javascript";
    if (name.startsWith("python")) return "python";
    if (name.startsWith("java")) return "java";
    if (name.startsWith("c (")) return "c";
    if (name.startsWith("ruby")) return "ruby";
    if (name.startsWith("php")) return "php";
    if (name.startsWith("sql")) return "sql";
    if (name.startsWith("go")) return "go";
    if (name.startsWith("kotlin")) return "kotlin";
    if (name.startsWith("swift")) return "swift";
    if (name.startsWith("typescript")) return "typescript";
    if (name.startsWith("rust")) return "rust";
    if (name.startsWith("r (")) return "r";
    if (name.includes("html")) return "html";
    if (name.includes("css")) return "css";

    return "";
}



// OPEN COMPILER

compilerButton.addEventListener("click", () => {
    compilerWindow.classList.toggle("active");
});


// CLOSE COMPILER

closeCompiler.addEventListener("click", () => {
    compilerWindow.classList.remove("active");
});


// FULLSCREEN

fullscreenButton.addEventListener("click", () => {

    compilerWindow.classList.toggle("fullscreen");

    fullscreenButton.textContent =
        compilerWindow.classList.contains("fullscreen")
        ? "⛶"
        : "⛶";

});


// LOAD LANGUAGES

async function loadLanguages() {

    try {

        const response = await fetch(`${API}/languages/`);

        if (!response.ok) {
            throw new Error("Could not load languages");
        }

        const languages = await response.json();

        languageSelect.innerHTML = "";

        // SPECIAL HTML PREVIEW OPTION

        const htmlOption = document.createElement("option");

        htmlOption.value = "html-preview";
        htmlOption.textContent = "HTML / CSS Live Preview";
        htmlOption.dataset.key = "html";

        languageSelect.appendChild(htmlOption);


        // JUDGE0 LANGUAGES

        languages.forEach(language => {

            const option = document.createElement("option");

            option.value = language.id;
            option.textContent = language.name;

            const name = language.name.toLowerCase();

            option.dataset.key = name;

            languageSelect.appendChild(option);

        });


        // DETECT CURRENT PAGE

        const pageName = window.location.pathname
            .split("/")
            .pop()
            .replace(/\.html$/i, "")
            .toLowerCase();


        const targetLanguage = pageLanguageMap[pageName];


        // AUTO SELECT

        if (targetLanguage === null) {

            languageSelect.value = "html-preview";

            codeInput.value =
                codeTemplates[pageName] || codeTemplates["html"];

            resultBox.textContent =
                "HTML / CSS Preview Mode Ready!";

        }

        else if (targetLanguage) {

            const matchedLanguage = languages.find(language =>
                language.name.toLowerCase().startsWith(targetLanguage)
            );

            if (matchedLanguage) {

                languageSelect.value = matchedLanguage.id;

                codeInput.value =
                    codeTemplates[pageName] || "";

                resultBox.textContent =
                    "Selected: " + matchedLanguage.name;

            }

        }

    }

    catch (error) {

        languageSelect.innerHTML =
            '<option value="html-preview">HTML / CSS Live Preview</option>';

        resultBox.textContent =
            "Could not load Judge0 languages. HTML Preview is still available.";

    }

}


// START

loadLanguages();


// LANGUAGE CHANGE

languageSelect.addEventListener("change", () => {

    const key = getCurrentLanguage();

    if (key === "html") {

        codeInput.value = codeTemplates["html"];

    }

    else if (codeTemplates[key]) {

        codeInput.value = codeTemplates[key];

    }

    resultBox.textContent = "Template loaded. Ready to run!";

});


// LOAD TEMPLATE

templateButton.addEventListener("click", () => {

    const key = getCurrentLanguage();

    if (codeTemplates[key]) {

        codeInput.value = codeTemplates[key];

        resultBox.textContent = "Starter template loaded!";

    }

    else {

        resultBox.textContent =
            "No starter template available for this language.";

    }

});


// CLEAR CODE

clearButton.addEventListener("click", () => {

    codeInput.value = "";

    resultBox.textContent = "Code editor cleared.";

});


// CLEAR OUTPUT

clearOutputButton.addEventListener("click", () => {

    resultBox.textContent = "Output cleared.";

});


// DOWNLOAD CODE

downloadButton.addEventListener("click", () => {

    const code = codeInput.value;

    if (!code.trim()) {

        resultBox.textContent = "Write code before downloading.";
        return;

    }

    const key = getCurrentLanguage();

    const extension = fileExtensions[key] || "txt";

    const blob = new Blob([code], {
        type: "text/plain"
    });

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");

    link.href = url;
    link.download = "program." + extension;

    document.body.appendChild(link);

    link.click();

    link.remove();

    URL.revokeObjectURL(url);

    resultBox.textContent = "Code downloaded successfully!";

});


// HTML LIVE PREVIEW

function showHTMLPreview() {

    const key = getCurrentLanguage();

    let code = codeInput.value;

    if (!code.trim()) {

        resultBox.textContent = "Write HTML or CSS first.";
        return;

    }


    // CSS ONLY PREVIEW

    if (key === "css") {

        code = `
        <!DOCTYPE html>
        <html>
        <head>
            <style>
                ${code}
            </style>
        </head>
        <body>
            <h1>CSS Live Preview</h1>
            <p>Your CSS is applied to this sample webpage.</p>
            <button>Sample Button</button>
        </body>
        </html>
        `;

    }


    previewFrame.srcdoc = code;

    previewArea.classList.add("active");

    resultBox.textContent = "Live Preview updated!";

}


// PREVIEW BUTTON

previewButton.addEventListener("click", showHTMLPreview);


// RUN CODE

runButton.addEventListener("click", async () => {

    const sourceCode = codeInput.value;
    const languageId = languageSelect.value;
    const input = programInput.value;

    const key = getCurrentLanguage();


    if (!sourceCode.trim()) {

        resultBox.textContent = "Please write some code first.";
        return;

    }


    // HTML PREVIEW MODE

    if (languageId === "html-preview" || key === "html" || key === "css") {

        showHTMLPreview();

        return;

    }


    if (!languageId || !Number.isInteger(Number(languageId))) {

        resultBox.textContent = "Please select a supported language.";
        return;

    }


    runButton.disabled = true;
    runButton.textContent = "Running...";

    resultBox.textContent = "Submitting code...";


    try {

        // SUBMIT CODE

        const response = await fetch(
            `${API}/submissions/?base64_encoded=false&wait=false`,
            {

                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({

                    source_code: sourceCode,
                    language_id: Number(languageId),
                    stdin: input

                })

            }
        );


        if (!response.ok) {

            throw new Error("Submission failed: " + response.status);

        }


        const submission = await response.json();


        if (!submission.token) {

            throw new Error("Compiler did not return a token.");

        }


        let result = null;


        // CHECK RESULT

        for (let i = 0; i < 30; i++) {

            await new Promise(resolve =>
                setTimeout(resolve, 1000)
            );


            const checkResponse = await fetch(
                `${API}/submissions/${submission.token}?base64_encoded=false`
            );


            if (!checkResponse.ok) {

                throw new Error("Could not get execution result.");

            }


            result = await checkResponse.json();


            if (result.status && result.status.id > 2) {

                break;

            }

        }


        // DISPLAY RESULT

        if (!result || !result.status || result.status.id <= 2) {

            resultBox.textContent =
                "Execution is taking too long. Please try again.";

        }

        else {

            const output =
                result.stdout ||
                result.compile_output ||
                result.stderr ||
                result.message ||
                result.status.description;

            resultBox.textContent =
                "Status: " + result.status.description +
                "\n\n" + output;

        }

    }


    catch (error) {

        resultBox.textContent =
            "Compiler Error: " + error.message;

    }


    finally {

        runButton.disabled = false;
        runButton.textContent = "▶ Run Code";

    }

});


// KEYBOARD SHORTCUT

codeInput.addEventListener("keydown", event => {

    if (event.ctrlKey && event.key === "Enter") {

        event.preventDefault();

        runButton.click();

    }

});
