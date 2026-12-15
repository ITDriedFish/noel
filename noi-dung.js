/* SỬA NỘI DUNG Ở ĐÂY. Chỉ đổi phần trong ngoặc kép hoặc con số, lưu lại rồi mở index.html. */
window.NOI_DUNG = {
  tenTab: "Giáng Sinh Cùng Bạn",
  chuLon: "Merry Christmas",
  nguoiNhan: "người bạn thân của tôi",           // tên người nhận
  nguoiGui: "người bạn luôn ở đây",           // tên người gửi
  tieuDe: "Giáng Sinh Vui Vẻ!",
  loiChuc: [                                    // mỗi dòng là một câu chúc
    "Chúc bạn một mùa đông thật ấm áp, ít deadline và nhiều tiếng cười,",
    "bình an, khỏe mạnh và gặp thật nhiều điều may mắn.",
    "Cảm ơn vì đã là một người bạn tuyệt vời của mình nhé."
  ],
  quaHanhPhuc: "Chúc bạn năm nay mọi dự định đều thành hiện thực, và mỗi sáng thức dậy đều có một lý do để vui.",
  quaTinhYeu: "Có những người bạn như bạn, mùa đông nào cũng thấy ấm.",
  chucKhiChamQuaChau: [                         // khi chạm quả châu trên cây
    "Chúc bạn một mùa Giáng Sinh thật vui, ăn ngon ngủ khỏe",
    "Mong bạn luôn bình an và hạnh phúc",
    "Năm mới an khang, vạn sự như ý, tiền vào như nước",
    "Cảm ơn vì đã luôn ở bên cạnh nhau, tụi mình còn nhiều mùa Noel nữa nhé"
  ],
  biMat: "Bạn tìm ra bí mật của vầng trăng rồi. Ước thêm một điều nhé!",  // chạm trăng 3 lần
  thuBiMat: "Gửi bạn,\n\nCảm ơn bạn vì đã luôn ở đó, lúc vui cũng như lúc mệt.\nMong tụi mình sẽ còn cùng nhau đi qua thật nhiều mùa Giáng Sinh, cười thật nhiều và quậy thật nhiều nữa.\n\nGiáng Sinh vui vẻ nhé, bạn hiền!",
  anh: [                                        // ảnh kỷ niệm: đường dẫn + chú thích
    { file: "assets/photos/1.jpg", chu: "Ngày tụi mình quen nhau" },
    { file: "assets/photos/2.jpg", chu: "Một buổi đi chơi thật vui" },
    { file: "assets/photos/3.jpg", chu: "Mùa đông của tụi mình" }
  ],
  nhac: {
    url: "", // DÁN LINK ÂM THANH HOẶC YOUTUBE / SPOTIFY / SOUNDCLOUD VÀO ĐÂY. Để trống để dùng nhạc có sẵn.
    file: "assets/audio/sai-gon-dau-co-lanh.mp3", // file MP3 bạn được phép dùng
    amLuong: 0.4,        // mức mặc định cố định 40% khi bắt đầu
    giayTangDan: 0,      // phát ngay ở mức 40%, không tăng dần
    nhipMoiPhut: 0,      // nhịp bài hát để đèn nhấp nháy theo (0 = tắt)
    treNhipGiay: 0       // chỉnh nếu đèn bị lệch nhịp
  },
  tocDo: 1,              // tốc độ hoạt cảnh: 0.5 chậm, 2 nhanh
  mauHat: ["#2bdc92", "#6bf5b8", "#ffd98a", "#ff3d6e", "#fff8e8"], // màu hạt trên cây
  luongTuyet: 50         // 0 đến 100
};
