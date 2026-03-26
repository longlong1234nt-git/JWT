export const authMe = async (req, res) => {
    try {
        const user = req.user; // req.user được gán trong middleware protectedRoute sau khi xác thực token thành công
        return res.status(200).json({ user });
    } catch (error) {
        console.error("Lỗi khi gọi authMe", error);
        return res.status(500).json({ message: "Error" });
    }
};

export const test = async (req, res) =>  {
    return res.sendStatus(204);
}