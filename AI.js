

const userInput = document.getElementById("userInput");
const longText = document.getElementById("longText");

const askBtn = document.getElementById("askBtn");
const summaryBtn = document.getElementById("summaryBtn");
const ideaBtn = document.getElementById("ideaBtn");
const defineBtn = document.getElementById("defineBtn");

const clearBtn = document.getElementById("clearBtn");

const output = document.getElementById("output");

const loading = document.getElementById("loading");

const errorBox = document.getElementById("errorBox");
const errorMessage = document.getElementById("errorMessage");

const statusDot = document.getElementById("statusDot");
const statusText = document.getElementById("statusText");



const API_KEY = "GEMINI_API";




const API_URL =
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${API_KEY}`;




const buttons = [
    askBtn,
    summaryBtn,
    ideaBtn,
    defineBtn
];



const setLoading = (isLoading) => {

    if (isLoading) {

        // Show loading DOM
        loading.classList.remove("hidden");

        statusText.innerText = "Generating...";

        statusDot.style.background = "#f59e0b";

    } else {

        // Hide loading DOM
        loading.classList.add("hidden");

        statusText.innerText = "Ready";

        statusDot.style.background = "#22c55e";
    }


    // Disable all buttons during API request

    buttons.forEach((button) => {

        button.disabled = isLoading;

    });

};




const showError = (message) => {

    errorMessage.innerText = message;

    errorBox.classList.remove("hidden");

    statusText.innerText = "Error";

    statusDot.style.background = "#ef4444";

};


const hideError = () => {

    errorBox.classList.add("hidden");

    errorMessage.innerText = "";

};



const validateInput = (value) => {

    if (!value || !value.trim()) {

        showError(
            "Please enter some text before clicking the button."
        );

        return false;
    }

    return true;

};



const buildPrompt = (instruction, ...inputs) => {

    return `${instruction}

${inputs
        .filter((input) => input && input.trim())
        .join("\n\n")}`;

};



const createRequestBody = (prompt) => {

    const baseRequest = {

        generationConfig: {

            temperature: 0.7,

            maxOutputTokens: 1000

        }

    };



    const requestBody = {

        ...baseRequest,

        contents: [

            {

                parts: [

                    {

                        text: prompt

                    }

                ]

            }

        ]

    };


    return requestBody;

};




const formatResponse = (text) => {

    const lines = text

        // split()
        .split("\n")

        // map()
        .map((line) => line.trim())

        // filter()
        .filter((line) => line.length > 0);


    return lines.join("\n\n");

};




const callGemini = async (prompt) => {

    hideError();

    output.innerText = "";

    setLoading(true);


    try {

        // Create request body

        const requestBody = createRequestBody(prompt);



        const response = await fetch(

            API_URL,

            {

                method: "POST",

                headers: {

                    "Content-Type": "application/json"

                },

                body: JSON.stringify(requestBody)

            }

        );


       

        if (!response.ok) {

            let errorData = {};

            try {

                errorData = await response.json();

            } catch {

                errorData = {};

            }


            const apiError =

                errorData?.error?.message ||

                `Request failed with status ${response.status}`;


            throw new Error(apiError);

        }


     

        const data = await response.json();


     

        const {

            candidates = [],

            promptFeedback = {}

        } = data;


        // Check blocked prompt

        if (promptFeedback.blockReason) {

            throw new Error(

                `Prompt blocked: ${promptFeedback.blockReason}`

            );

        }


        // Check candidates

        if (!candidates.length) {

            throw new Error(

                "Gemini did not return a response."

            );

        }

        const {

            content = {},

            finishReason

        } = candidates[0];



        const {

            parts = []

        } = content;


        

        const textParts = parts

            .map((part) => part.text || "")

            .filter((text) => text.length > 0);


      

        const finalText = textParts.reduce(

            (result, currentText) => {

                return result + currentText;

            },

            ""

        );



        if (!finalText.trim()) {

            throw new Error(

                `No text was returned. Finish reason: ${
                    finishReason || "Unknown"
                }`

            );

        }


      

        output.innerText = formatResponse(finalText);

    }


    catch (error) {

        console.error(

            "Gemini API Error:",

            error

        );


        output.innerText =

            "Something went wrong. Please check the error message above.";


        showError(error.message);

    }


    finally {

        // Always remove loading state

        setLoading(false);

    }

};




askBtn.addEventListener("click", () => {

    const input = userInput.value.trim();


    if (!validateInput(input)) {

        return;

    }


    const prompt = buildPrompt(

        "Answer the following question clearly and in simple language:",

        input

    );


    callGemini(prompt);

});




summaryBtn.addEventListener("click", () => {

    const text = longText.value.trim();


    if (!validateInput(text)) {

        return;

    }


    const prompt = buildPrompt(

        "Summarize the following text in simple and concise points:",

        text

    );


    callGemini(prompt);

});



ideaBtn.addEventListener("click", () => {

    const input = userInput.value.trim();


    if (!validateInput(input)) {

        return;

    }


    const prompt = buildPrompt(

        "Generate 5 creative and useful ideas about:",

        input

    );


    callGemini(prompt);

});



defineBtn.addEventListener("click", () => {

    const input = userInput.value.trim();


    if (!validateInput(input)) {

        return;

    }


    const prompt = buildPrompt(

        "Define the following term in very simple words. Give one example:",

        input

    );


    callGemini(prompt);

});




clearBtn.addEventListener("click", () => {

    userInput.value = "";

    longText.value = "";


    output.innerText =

        "Your AI-generated response will appear here...";


    hideError();


    statusText.innerText = "Ready";

    statusDot.style.background = "#22c55e";

});