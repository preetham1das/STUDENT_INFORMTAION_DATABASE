#include <iostream>
#include <fstream>
#include <vector>
#include <string>
#include <cstdlib>

#ifdef _WIN32
#define _WIN32_WINNT 0x0A00
#endif

#include <httplib.h>

using namespace std;
using namespace httplib;


struct Student {
    string name;
    int roll;
    string grade;
};


static vector<Student> students;


static string trim(const string &s) {
    size_t a = s.find_first_not_of(" \t\r\n");
    if (a == string::npos) return "";
    size_t b = s.find_last_not_of(" \t\r\n");
    return s.substr(a, b - a + 1);
}


void loadFromFile() {
    students.clear();
    ifstream in("students.txt");
    if (!in.is_open()) return; 

    string line;
    while (getline(in, line)) {
        line = trim(line);
        if (line.empty()) continue;

        
        if (line.find('|') != string::npos) {
            size_t p1 = line.find('|');
            size_t p2 = line.find('|', p1 + 1);
            if (p2 == string::npos) continue;
            string name = trim(line.substr(0, p1));
            string rollStr = trim(line.substr(p1 + 1, p2 - p1 - 1));
            string grade = trim(line.substr(p2 + 1));
            int roll = atoi(rollStr.c_str());
            if (roll == 0 && rollStr != "0") continue; 
            students.push_back({name, roll, grade});
            continue;
        }

        
        size_t last = line.find_last_of(' ');
        if (last == string::npos) continue;
        string grade = trim(line.substr(last + 1));
        string rest = trim(line.substr(0, last));
        size_t second = rest.find_last_of(' ');
        if (second == string::npos) continue;
        string rollStr = trim(rest.substr(second + 1));
        string name = trim(rest.substr(0, second));
        int roll = atoi(rollStr.c_str());
        if (roll == 0 && rollStr != "0") continue;
        students.push_back({name, roll, grade});
    }

    in.close();
}


void saveToFile() {
    ofstream out("students.txt");
    if (!out.is_open()) return;
    for (size_t i = 0; i < students.size(); ++i) {
        const Student &s = students[i];
        out << s.name << "|" << s.roll << "|" << s.grade << "\n";
    }
    out.close();
}


string studentsToJson() {
    string json = "[";
    for (size_t i = 0; i < students.size(); ++i) {
        if (i) json += ",";
        const Student &s = students[i];
        json += "{\"name\":\"" + s.name + "\",\"roll\":" + to_string(s.roll) + ",\"grade\":\"" + s.grade + "\"}";
    }
    json += "]";
    return json;
}

int main() {
    loadFromFile();

    Server app;

    
    app.Options(R"(/.*)", [](const Request&, Response& res) {
        res.set_header("Access-Control-Allow-Origin", "*");
        res.set_header("Access-Control-Allow-Methods", "GET, POST, DELETE, OPTIONS");
        res.set_header("Access-Control-Allow-Headers", "Content-Type");
        res.status = 200;
    });

    
    app.Get("/students", [&](const Request&, Response& res) {
        res.set_header("Access-Control-Allow-Origin", "*");
        res.set_header("Content-Type", "application/json");
        string json = studentsToJson();
        res.set_content(json, "application/json");
        res.status = 200;
    });

    
    app.Post("/add", [&](const Request& req, Response& res) {
        res.set_header("Access-Control-Allow-Origin", "*");
        res.set_header("Content-Type", "application/json");

        string body = req.body;
        string name = "";
        string grade = "";
        int roll = 0;

        
        size_t npos = body.find("\"name\"");
        if (npos != string::npos) {
            size_t q1 = body.find('"', npos + 6);
            size_t q2 = body.find('"', q1 + 1);
            if (q1 != string::npos && q2 != string::npos) name = body.substr(q1 + 1, q2 - q1 - 1);
        }

        
        size_t rpos = body.find("\"roll\"");
        if (rpos != string::npos) {
            size_t colon = body.find(':', rpos);
            if (colon != string::npos) {
                size_t end = body.find_first_of(",}\n", colon + 1);
                string rstr = (end == string::npos) ? trim(body.substr(colon + 1)) : trim(body.substr(colon + 1, end - colon - 1));
                roll = atoi(rstr.c_str());
            }
        }

        
        size_t gpos = body.find("\"grade\"");
        if (gpos != string::npos) {
            size_t q1 = body.find('"', gpos + 6);
            size_t q2 = body.find('"', q1 + 1);
            if (q1 != string::npos && q2 != string::npos) grade = body.substr(q1 + 1, q2 - q1 - 1);
        }

        if (name.empty() || grade.empty() || roll == 0) {
            res.set_content("{\"error\":\"Invalid data\"}", "application/json");
            res.status = 400;
            return;
        }

        
        for (size_t i = 0; i < students.size(); ++i) {
            if (students[i].roll == roll) {
                res.set_content("{\"error\":\"Roll exists\"}", "application/json");
                res.status = 409;
                return;
            }
        }

        students.push_back({name, roll, grade});
        saveToFile();

        res.set_content(studentsToJson(), "application/json");
        res.status = 201;
    });

    
    app.Delete(R"(/delete/(\d+))", [&](const Request& req, Response& res) {
        res.set_header("Access-Control-Allow-Origin", "*");
        res.set_header("Content-Type", "application/json");

        if (req.matches.size() < 2) {
            res.set_content("{\"error\":\"No roll provided\"}", "application/json");
            res.status = 400;
            return;
        }

        int roll = stoi(req.matches[1]);
        bool found = false;
        for (size_t i = 0; i < students.size(); ++i) {
            if (students[i].roll == roll) {
                
                students.erase(students.begin() + i);
                found = true;
                break;
            }
        }

        if (found) {
            saveToFile();
            res.set_content(studentsToJson(), "application/json");
            res.status = 200;
        } else {
            res.set_content("{\"error\":\"Not found\"}", "application/json");
            res.status = 404;
        }
    });

    cout << "Server starting on http://0.0.0.0:5000" << endl;
    if (!app.listen("0.0.0.0", 5000)) {
        cerr << "Failed to start server" << endl;
        return 1;
    }
    return 0;
}
