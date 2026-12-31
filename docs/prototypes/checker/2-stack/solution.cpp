bool isValid(string s) {
    vector<char> open;
    for (int i = 0; i < s.size(); i++) {
        char c = s[i]; // @step read
        if (c == '(' || c == '[' || c == '{') {
            open.push_back(c); // @step push
            continue;
        }
        if (open.empty()) {
            return false; // @step nothing-open
        }
        char top = open.back(); // @step compare
        bool match = (top == '(' && c == ')') || (top == '[' && c == ']') || (top == '{' && c == '}');
        if (!match) {
            return false; // @step mismatch
        }
        open.pop_back(); // @step pop
    }
    return open.empty(); // @step finish
}
