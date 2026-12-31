def is_valid(s):
    changed = True
    while changed:
        changed = False  # @step new-pass
        for i in range(len(s) - 1):
            pair = s[i:i + 2]  # @step look
            if pair == "()" or pair == "[]" or pair == "{}":
                s = s[:i] + s[i + 2:]  # @step remove
                changed = True
                break
    return s == ""  # @step finish
