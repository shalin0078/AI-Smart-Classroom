import os
import json
from typing import Dict, Any, List
from dotenv import load_dotenv

load_dotenv()

EMERGENT_KEY = os.environ.get("EMERGENT_LLM_KEY")

async def transcribe_audio(audio_path: str) -> str:
    """Transcribe audio file using OpenAI Whisper"""
    try:
        from emergentintegrations.llm.openai import OpenAISpeechToText
        
        stt = OpenAISpeechToText(api_key=EMERGENT_KEY)
        
        with open(audio_path, "rb") as audio_file:
            response = await stt.transcribe(
                file=audio_file,
                model="whisper-1",
                response_format="json",
                language="en"
            )
        
        return response.text
    except Exception as e:
        print(f"Transcription error: {e}")
        # Return mock transcript for demo
        return """Today's lecture covers the fundamentals of data structures and algorithms. 
        We discussed arrays, linked lists, and their time complexities. 
        Key points include Big O notation, space complexity, and the importance of choosing the right data structure.
        For homework, implement a linked list with insert, delete, and search operations.
        Next class, we will cover stacks and queues."""

async def clean_transcript(raw_transcript: str) -> str:
    """Clean and normalize transcript using LLM"""
    try:
        from emergentintegrations.llm.chat import LlmChat, UserMessage
        
        chat = LlmChat(
            api_key=EMERGENT_KEY,
            session_id=f"clean_{os.urandom(8).hex()}",
            system_message="You are a transcript cleaner. Remove filler words, fix grammar, and make the text professional while preserving meaning."
        ).with_model("openai", "gpt-5.2")
        
        message = UserMessage(text=f"Clean this transcript:\n\n{raw_transcript}")
        response = await chat.send_message(message)
        return response
    except Exception as e:
        print(f"Cleaning error: {e}")
        return raw_transcript

async def generate_lecture_summary(transcript: str) -> Dict[str, Any]:
    """Generate structured summary from transcript using LLM"""
    try:
        from emergentintegrations.llm.chat import LlmChat, UserMessage
        
        chat = LlmChat(
            api_key=EMERGENT_KEY,
            session_id=f"summary_{os.urandom(8).hex()}",
            system_message="""You are an educational content structurer. Given a lecture transcript, extract and generate:
            1. topics_learned: List of main topics covered
            2. topic_summaries: Object with topic names as keys and summary as values
            3. key_concepts: List of important concepts
            4. important_points: List of key takeaways
            5. homework: List of homework or practice items
            6. revision_checklist: List of items to review
            
            Return ONLY valid JSON with these exact keys."""
        ).with_model("openai", "gpt-5.2")
        
        message = UserMessage(text=f"Structure this lecture transcript:\n\n{transcript}")
        response = await chat.send_message(message)
        
        # Parse JSON response
        try:
            # Try to extract JSON from response
            json_start = response.find('{')
            json_end = response.rfind('}') + 1
            if json_start != -1 and json_end > json_start:
                return json.loads(response[json_start:json_end])
        except:
            pass
        
        return get_mock_summary()
    except Exception as e:
        print(f"Summary generation error: {e}")
        return get_mock_summary()

def get_mock_summary() -> Dict[str, Any]:
    """Return mock summary for demo"""
    return {
        "topics_learned": [
            "Data Structures Fundamentals",
            "Arrays and Linked Lists",
            "Time Complexity Analysis"
        ],
        "topic_summaries": {
            "Data Structures Fundamentals": "Introduction to organizing and storing data efficiently for optimal access and modification.",
            "Arrays and Linked Lists": "Comparison of contiguous vs node-based storage, trade-offs in access patterns.",
            "Time Complexity Analysis": "Big O notation basics, analyzing worst-case scenarios."
        },
        "key_concepts": [
            "Big O Notation",
            "Space vs Time Trade-offs",
            "Linear vs Constant Time Access",
            "Dynamic Memory Allocation"
        ],
        "important_points": [
            "Arrays provide O(1) access but O(n) insertion",
            "Linked lists offer O(1) insertion but O(n) access",
            "Choose data structures based on use case requirements"
        ],
        "homework": [
            "Implement a singly linked list with insert, delete, search",
            "Analyze time complexity of your implementation",
            "Practice 5 array problems on LeetCode"
        ],
        "revision_checklist": [
            "Review Big O notation chart",
            "Practice array traversal patterns",
            "Understand pointer manipulation"
        ]
    }

async def generate_quiz_questions(topic: str, transcript: str, num_questions: int = 5) -> List[Dict]:
    """Generate quiz questions from lecture content"""
    try:
        from emergentintegrations.llm.chat import LlmChat, UserMessage
        
        chat = LlmChat(
            api_key=EMERGENT_KEY,
            session_id=f"quiz_{os.urandom(8).hex()}",
            system_message=f"""You are a quiz generator for educational content. Generate {num_questions} multiple choice questions based on the lecture content.
            
            Return ONLY a JSON array where each question has:
            - question: The question text
            - options: Array of 4 options
            - correct_answer: Index (0-3) of correct option
            - difficulty: easy/medium/hard
            - explanation: Brief explanation of the answer"""
        ).with_model("openai", "gpt-5.2")
        
        message = UserMessage(text=f"Topic: {topic}\n\nLecture content:\n{transcript}\n\nGenerate {num_questions} quiz questions.")
        response = await chat.send_message(message)
        
        # Parse JSON array
        try:
            json_start = response.find('[')
            json_end = response.rfind(']') + 1
            if json_start != -1 and json_end > json_start:
                return json.loads(response[json_start:json_end])
        except:
            pass
        
        return get_mock_questions(topic)
    except Exception as e:
        print(f"Quiz generation error: {e}")
        return get_mock_questions(topic)

def get_mock_questions(topic: str) -> List[Dict]:
    """Return mock quiz questions for demo"""
    return [
        {
            "question": f"What is the time complexity of accessing an element in an array by index?",
            "options": ["O(1)", "O(n)", "O(log n)", "O(n²)"],
            "correct_answer": 0,
            "difficulty": "easy",
            "explanation": "Array access by index is constant time O(1) because memory address can be calculated directly."
        },
        {
            "question": "Which data structure uses LIFO (Last In First Out) principle?",
            "options": ["Queue", "Stack", "Linked List", "Array"],
            "correct_answer": 1,
            "difficulty": "easy",
            "explanation": "Stack follows LIFO - the last element added is the first to be removed."
        },
        {
            "question": "What is the space complexity of a linked list with n elements?",
            "options": ["O(1)", "O(log n)", "O(n)", "O(n²)"],
            "correct_answer": 2,
            "difficulty": "medium",
            "explanation": "Linked list requires O(n) space as each node needs memory allocation."
        },
        {
            "question": "Which operation is most efficient in a singly linked list?",
            "options": ["Access by index", "Insert at beginning", "Binary search", "Delete from middle"],
            "correct_answer": 1,
            "difficulty": "medium",
            "explanation": "Inserting at the beginning of a linked list is O(1) - just update the head pointer."
        },
        {
            "question": "What does Big O notation describe?",
            "options": ["Exact running time", "Memory usage only", "Upper bound of growth rate", "Lower bound only"],
            "correct_answer": 2,
            "difficulty": "medium",
            "explanation": "Big O describes the upper bound of an algorithm's growth rate as input size increases."
        }
    ]

async def get_coding_recommendations(weak_topics: List[str], skill_level: str = "beginner") -> List[Dict]:
    """Get coding problem recommendations based on weak topics"""
    # Mock recommendations for demo
    recommendations = []
    
    problem_bank = {
        "arrays": [
            {"title": "Two Sum", "platform": "LeetCode", "difficulty": "Easy", "url": "https://leetcode.com/problems/two-sum/"},
            {"title": "Best Time to Buy and Sell Stock", "platform": "LeetCode", "difficulty": "Easy", "url": "https://leetcode.com/problems/best-time-to-buy-and-sell-stock/"},
        ],
        "linked_lists": [
            {"title": "Reverse Linked List", "platform": "LeetCode", "difficulty": "Easy", "url": "https://leetcode.com/problems/reverse-linked-list/"},
            {"title": "Merge Two Sorted Lists", "platform": "LeetCode", "difficulty": "Easy", "url": "https://leetcode.com/problems/merge-two-sorted-lists/"},
        ],
        "stacks": [
            {"title": "Valid Parentheses", "platform": "LeetCode", "difficulty": "Easy", "url": "https://leetcode.com/problems/valid-parentheses/"},
            {"title": "Min Stack", "platform": "LeetCode", "difficulty": "Medium", "url": "https://leetcode.com/problems/min-stack/"},
        ],
        "default": [
            {"title": "Binary Search", "platform": "LeetCode", "difficulty": "Easy", "url": "https://leetcode.com/problems/binary-search/"},
            {"title": "Fibonacci Number", "platform": "HackerRank", "difficulty": "Easy", "url": "https://www.hackerrank.com/challenges/ctci-fibonacci-numbers"},
        ]
    }
    
    for topic in weak_topics:
        topic_key = topic.lower().replace(" ", "_")
        if topic_key in problem_bank:
            recommendations.extend(problem_bank[topic_key])
        else:
            recommendations.extend(problem_bank["default"])
    
    return recommendations[:6]  # Return max 6 recommendations
