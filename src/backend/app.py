from flask import Flask, request, jsonify
from flask_cors import CORS
from flask import send_from_directory
from werkzeug.utils import secure_filename
from serpapi import GoogleSearch
import subprocess
import tempfile
import os
from dotenv import load_dotenv
import openai
import json
import ast
import difflib

load_dotenv()

openai.api_key = os.getenv("OPENAI_API_KEY")
serpapi_key = os.getenv("SERPAPI_KEY")
app = Flask(__name__)
HOMEWORK_FILE = 'uploads/homework.json'
UPLOAD_FOLDER = 'uploads'
case_descriptions = {
    1: "设计一个程序，根据输入的垃圾描述，自动将垃圾分类为可回收物、湿垃圾、干垃圾、有害垃圾。",
    2: "设计一个系统，优化城市主要路口的交通信号灯切换顺序，以减少高峰期拥堵。",
    3: "处理环境传感器数据，检测并标记可能的异常值，比如PM2.5浓度突增等情况。",
}

ALLOWED_EXTENSIONS = {'pdf'}

app.config['UPLOAD_FOLDER'] = UPLOAD_FOLDER

if not os.path.exists(UPLOAD_FOLDER):
    os.makedirs(UPLOAD_FOLDER)

CORS(app, origins=["http://localhost:3000", "http://127.0.0.1:3000"])

@app.route('/ask_openai', methods=['POST'])
def ask_openai():
    data = request.get_json()
    prompt = data.get('prompt')

    if not prompt:
        return jsonify({'error': '缺少prompt'}), 400

    try:
        response = openai.ChatCompletion.create(
            model="gpt-3.5-turbo",
            messages=[{"role": "user", "content": prompt}],
            temperature=0.7
        )
        message = response['choices'][0]['message']['content']
        return jsonify({'reply': message})
    except Exception as e:
        return jsonify({'error': str(e)}), 500
    
@app.route('/execute', methods=['POST'])
def execute_code():
    if os.getenv("ALLOW_UNSAFE_LOCAL_EXECUTION") != "1":
        return jsonify({"error": "Host execution disabled in the portfolio demo"}), 403
    data = request.get_json()
    code = data.get('code')
    language = data.get('language')

    if not code or not language:
        return jsonify({'error': '缺少代码或语言'}), 400

    try:
        if language == 'python':
            return run_python(code)
        elif language == 'c':
            return run_c(code)
        elif language == 'cpp':
            return run_cpp(code)
        else:
            return jsonify({'error': '不支持的语言'}), 400
    except Exception as e:
        return jsonify({'error': str(e)}), 500
    
@app.route('/upload', methods=['POST'])
def upload_file():
    if 'lecture' not in request.files:
        return jsonify({'error': 'No file part'}), 400

    file = request.files['lecture']
    if file.filename == '':
        return jsonify({'error': 'No selected file'}), 400

    if file and allowed_file(file.filename):
        filename = secure_filename(file.filename)
        filepath = os.path.join(app.config['UPLOAD_FOLDER'], filename)
        file.save(filepath)

        with open(os.path.join(UPLOAD_FOLDER, 'latest.txt'), 'w') as f:
            f.write(filename)

        return jsonify({'message': '文件上传成功', 'filename': filename})
    else:
        return jsonify({'error': '仅支持 PDF 文件'}), 400

@app.route('/latest', methods=['GET'])
def get_latest_file():
    try:
        with open(os.path.join(UPLOAD_FOLDER, 'latest.txt'), 'r') as f:
            filename = f.read().strip()
        return jsonify({'filename': filename})
    except Exception:
        return jsonify({'error': '暂时没有上传的文件'}), 404

@app.route('/uploads/<filename>')
def serve_file(filename):
    return send_from_directory(app.config['UPLOAD_FOLDER'], filename)

@app.route('/upload_homework', methods=['POST'])
def upload_homework():
    count = int(request.form.get('homeworkCount', 0))
    homeworks = []

    for i in range(count):
        detail = request.form.get(f'detail_{i}')
        answer = request.form.get(f'answer_{i}')
        testcase = request.form.get(f'testcase_{i}')
        homeworks.append({
            'id': i + 1,
            'title': f'作业题目 {i+1}',
            'description': detail,
            'answer': answer,
            'testcase': testcase
        })

    with open(HOMEWORK_FILE, 'w', encoding='utf-8') as f:
        json.dump(homeworks, f, ensure_ascii=False, indent=2)

    return jsonify({'message': '作业上传成功'})

@app.route('/get_homework', methods=['GET'])
def get_homework():
    if not os.path.exists(HOMEWORK_FILE):
        return jsonify({'homework': []})

    with open(HOMEWORK_FILE, 'r', encoding='utf-8') as f:
        homeworks = json.load(f)

    return jsonify({'homework': homeworks})

@app.route('/ask_lecture_ai', methods=['POST'])
def ask_lecture_ai():
    data = request.get_json()
    question = data.get('question')
    history = data.get('history', [])
    lecture = data.get('lecture', '')

    if not question:
        return jsonify({'error': '缺少问题内容'}), 400

    try:
        search_result = search_google(question)

        messages = [
            {"role": "system", "content": "你是一个专业讲义教学助手，能结合讲义内容和互联网上找到的资料帮助学生理解。"},
            {"role": "system", "content": f"以下是当前讲义的节选：\n{lecture[:2000]}"},
            {"role": "system", "content": f"以下是你从网络搜索得来的资料摘要：\n{search_result}"}
        ]
        messages += history
        messages.append({"role": "user", "content": question})

        response = openai.ChatCompletion.create(
            model="gpt-3.5-turbo",
            messages=messages,
            temperature=0.7
        )
        reply = response['choices'][0]['message']['content']
        return jsonify({'reply': reply})

    except Exception as e:
        return jsonify({'error': str(e)}), 500


def search_google(query):
    try:
        params = {
            "q": query,
            "hl": "zh-cn",
            "gl": "cn",
            "api_key": serpapi_key
        }
        search = GoogleSearch(params)
        results = search.get_dict()
        top = results.get("organic_results", [])[:3]
        summaries = [item.get("title", "") + "\n" + item.get("snippet", "") for item in top]
        return "\n\n".join(summaries) if summaries else "无搜索结果。"
    except Exception as e:
        return f"搜索失败：{str(e)}"

def allowed_file(filename):
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS


def run_python(code):
    with tempfile.NamedTemporaryFile(mode='w', suffix='.py', delete=False, encoding='utf-8') as temp:
        temp.write(code)
        temp_filename = temp.name
    try:
        result = subprocess.run(['python', temp_filename], capture_output=True, text=True, timeout=5)
        output = result.stdout + result.stderr
    finally:
        os.unlink(temp_filename)
    return jsonify({'output': output})

@app.route('/analyze_code', methods=['POST'])
def analyze_code():
    data = request.get_json()
    student_code = data.get('student_code', '')
    correct_code = data.get('correct_code', '')
    question_detail = data.get('question_detail', '')
    user_question = data.get('user_question', '')

    if not student_code or not correct_code:
        return jsonify({'error': '缺少代码'}), 400

    try:
        score = compare_ast(student_code, correct_code)

        if score >= 0.2:
            if user_question:
                prompt = f"""你是一个编程助教。学生提出了如下问题：

"{user_question}"

这是学生当前的代码：
{student_code}

这是教师提供的参考答案（仅供参考，回答时不要直接抄答案）：
{correct_code}

学生代码和参考答案之间的结构差异请简单参考，不必深入描述。

请围绕学生的问题，给出启发式、分步骤的引导回答：
- 可以解释相关概念
- 可以指出潜在误区
- 可以给出思考方向
- 不能直接给出最终完整代码
- 不要提到参考答案或者任意指向correct_code的内容
- 语气友好、鼓励、耐心

回答请以自然流畅的中文给出。
"""
            else:
                prompt = f"""你是一个编程助教。  
学生当前提交了以下代码：

{student_code}

参考答案是：

{correct_code}

请基于两段代码的AST结构差异：
- 避免把正确答案的存在说出来，只需要告诉学生他的代码是缺失部分的
- 一步一步来，不要一次性给出所有的差异
- 先给出学生代码的AST结构
- 给学生改进方向
- 不能直接给出完整正确代码
- 语气友好、鼓励性，提示继续思考

回答请用自然流畅的中文。
"""

            response = openai.ChatCompletion.create(
                model="gpt-3.5-turbo",
                messages=[{"role": "user", "content": prompt}],
                temperature=0.7
            )
            message = response['choices'][0]['message']['content']

            return jsonify({'match_score': round(score * 100, 2), 'reply': message})
        else:
            return jsonify({
                'match_score': round(score * 100, 2),
                'reply': "你目前写的思路和正确解法差异较大，建议再思考一下，可以参考以下资料学习：",
                'recommendations': [
                    "https://www.runoob.com/python3/python3-functions.html",
                    "https://www.liaoxuefeng.com/wiki/1016959663602400/1017454145929440",
                    "https://realpython.com/defining-your-own-python-function/"
                ]
            })
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/real_life_chat', methods=['POST'])
def real_life_chat():
    data = request.get_json()
    case_id = data.get('case_id')
    history = data.get('history', [])
    current_input = data.get('current_input', '')
    code_snapshot = data.get('code_snapshot', '')

    base_prompt = f"""你是一个编程助教，正在引导学生探索解决如下现实世界问题：
{case_descriptions[case_id]}

- 请采用启发式提问方式逐步引导学生理解问题
- 每一个问题除非学生答案非常错误，否则只要问一遍就行了，避免反复问同一个问题
- 不要一次性把所有的需要做的事情都告诉学生
- 多以问题形式引导学生思考
- 在告诉学生该做什么前先问一遍学生
- 在学生准备好前，不直接要求他们写代码
- 允许阶段性思考讨论
- 在学生有初步思路后，再逐步引导他们开始写小段代码
- 语气友好、耐心、鼓励探索，避免直接给答案

下面是目前的对话记录，请继续对话：
"""
    
    conversation = [{"role": "system", "content": base_prompt}]
    conversation += history
    conversation.append({"role": "user", "content": current_input})

    response = openai.ChatCompletion.create(
        model="gpt-3.5-turbo-16k",
        messages=conversation,
        temperature=0.7
    )

    reply = response['choices'][0]['message']['content']

    return jsonify({'reply': reply})


def run_c(code):
    with tempfile.TemporaryDirectory() as tmpdirname:
        source_file = os.path.join(tmpdirname, 'program.c')
        binary_file = os.path.join(tmpdirname, 'program')
        with open(source_file, 'w') as f:
            f.write(code)
        compile_result = subprocess.run(['gcc', source_file, '-o', binary_file], capture_output=True, text=True)
        if compile_result.returncode != 0:
            return jsonify({'output': compile_result.stderr})
        run_result = subprocess.run([binary_file], capture_output=True, text=True, timeout=5)
        return jsonify({'output': run_result.stdout + run_result.stderr})

def run_cpp(code):
    with tempfile.TemporaryDirectory() as tmpdirname:
        source_file = os.path.join(tmpdirname, 'program.cpp')
        binary_file = os.path.join(tmpdirname, 'program')
        with open(source_file, 'w') as f:
            f.write(code)
        compile_result = subprocess.run(['g++', source_file, '-o', binary_file], capture_output=True, text=True)
        if compile_result.returncode != 0:
            return jsonify({'output': compile_result.stderr})
        run_result = subprocess.run([binary_file], capture_output=True, text=True, timeout=5)
        return jsonify({'output': run_result.stdout + run_result.stderr})
    
def compare_ast(code1, code2):
    try:
        tree1 = ast.dump(ast.parse(code1), annotate_fields=False)
        tree2 = ast.dump(ast.parse(code2), annotate_fields=False)
        matcher = difflib.SequenceMatcher(None, tree1, tree2)
        return matcher.ratio()
    except:
        return 0.0

if __name__ == '__main__':
    app.run(host='127.0.0.1', port=5000)
