"""
Body Language & Vision Analysis
Uses MediaPipe for real-time posture, eye contact, and gesture detection.
This module is designed to run in the browser via the frontend,
but this Python version handles server-side video analysis.

For real-time browser analysis, see: frontend/components/BodyLanguageDetector.js
"""
from typing import Dict, Any, Optional
import asyncio


async def analyze_video_frame(frame_base64: str) -> Dict[str, Any]:
    """
    Analyze a single video frame for body language cues.
    Returns posture, eye contact, and face visibility metrics.
    """
    try:
        import cv2
        import mediapipe as mp
        import numpy as np
        import base64

        # Decode base64 frame
        frame_data = base64.b64decode(frame_base64)
        nparr = np.frombuffer(frame_data, np.uint8)
        frame = cv2.imdecode(nparr, cv2.IMREAD_COLOR)

        if frame is None:
            return _default_metrics()

        mp_face_mesh = mp.solutions.face_mesh
        mp_pose = mp.solutions.pose

        results = {}

        # Face and eye contact analysis
        with mp_face_mesh.FaceMesh(
            static_image_mode=True,
            max_num_faces=1,
            min_detection_confidence=0.5
        ) as face_mesh:
            rgb_frame = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
            face_results = face_mesh.process(rgb_frame)

            if face_results.multi_face_landmarks:
                results["face_detected"] = True
                landmarks = face_results.multi_face_landmarks[0].landmark

                # Check if looking at camera (simplified)
                nose_tip = landmarks[1]
                left_eye = landmarks[33]
                right_eye = landmarks[263]

                face_center_x = nose_tip.x
                eye_contact_score = 100 - abs(face_center_x - 0.5) * 200
                results["eye_contact_score"] = max(0, min(100, eye_contact_score))
            else:
                results["face_detected"] = False
                results["eye_contact_score"] = 0

        # Posture analysis
        with mp_pose.Pose(
            static_image_mode=True,
            min_detection_confidence=0.5
        ) as pose:
            pose_results = pose.process(rgb_frame)
            if pose_results.pose_landmarks:
                landmarks = pose_results.pose_landmarks.landmark
                left_shoulder = landmarks[mp_pose.PoseLandmark.LEFT_SHOULDER]
                right_shoulder = landmarks[mp_pose.PoseLandmark.RIGHT_SHOULDER]

                # Shoulder alignment (level = good posture)
                shoulder_diff = abs(left_shoulder.y - right_shoulder.y)
                posture_score = max(0, 100 - shoulder_diff * 500)
                results["posture_score"] = posture_score
                results["posture_detected"] = True
            else:
                results["posture_score"] = 50
                results["posture_detected"] = False

        return results

    except ImportError:
        print("MediaPipe/OpenCV not installed. Skipping vision analysis.")
        return _default_metrics()
    except Exception as e:
        print(f"Vision analysis error: {e}")
        return _default_metrics()


def _default_metrics() -> Dict[str, Any]:
    return {
        "face_detected": False,
        "eye_contact_score": 0,
        "posture_score": 50,
        "posture_detected": False,
        "note": "Vision analysis unavailable - install mediapipe and opencv-python"
    }


async def get_body_language_tips(metrics: Dict[str, Any]) -> list:
    """Generate tips based on body language metrics"""
    tips = []

    eye_contact = metrics.get("eye_contact_score", 0)
    posture = metrics.get("posture_score", 50)

    if eye_contact < 50:
        tips.append("📷 Maintain eye contact by looking directly at the camera, not the screen")
    elif eye_contact < 75:
        tips.append("👀 Good eye contact! Try to keep it consistent throughout")
    else:
        tips.append("✅ Excellent eye contact - you appear engaged and confident")

    if posture < 50:
        tips.append("🪑 Sit up straight! Good posture projects confidence")
    elif posture < 75:
        tips.append("💪 Good posture overall, try to keep shoulders level")
    else:
        tips.append("✅ Great posture - you look professional and confident")

    return tips
