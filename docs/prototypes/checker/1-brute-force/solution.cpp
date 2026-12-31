bool isValid(string s) {
    bool changed = true;
    while (changed) {
        changed = false; // @step new-pass
        for (int i = 0; i + 1 < s.size(); i++) {
            string pair = s.substr(i, 2); // @step look
            if (pair == "()" || pair == "[]" || pair == "{}") {
                s.erase(i, 2); // @step remove
                changed = true;
                break;
            }
        }
    }
    return s.empty(); // @step finish
}
