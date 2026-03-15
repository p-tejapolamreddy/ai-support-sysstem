async function testAPIs() {
    console.log("🚀 Starting API Tests...\n");

    try {
        // 1. Test Student Data Fetch (GET)
        console.log("Testing [GET] /api/student ...");
        let res = await fetch('http://localhost:5000/api/student');
        let data = await res.json();
        console.log("✅ Result: Successfully fetched data for", data.name, "- GPA:", data.gpa, "\n");

        // 2. Test Admissions AI (POST)
        console.log("Testing [POST] /api/admissions/check ...");
        res = await fetch('http://localhost:5000/api/admissions/check', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ gpa: 3.8, program: 'Computer Science' })
        });
        data = await res.json();
        console.log("✅ Result: Admission Status is", data.status, "\n");

        // 3. Test Chatbot AI (POST)
        console.log("Testing [POST] /api/chat ...");
        res = await fetch('http://localhost:5000/api/chat', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ message: "What is my gpa?" })
        });
        data = await res.json();
        console.log("✅ Result: AI Responded with ->", data.response, "\n");

        console.log("🎉 All automated tests completed successfully!");

    } catch (error) {
        console.error("❌ Test Failed! Make sure your backend server is running on port 5000.", error.message);
    }
}

testAPIs();
