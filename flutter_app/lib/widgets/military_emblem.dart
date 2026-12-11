import 'package:flutter/material.dart';

class MilitaryEmblemWidget extends StatelessWidget {
  final double size;
  const MilitaryEmblemWidget({super.key, this.size = 40});

  @override
  Widget build(BuildContext context) {
    return Container(
      width: size,
      height: size,
      decoration: BoxDecoration(
        color: const Color(0xFF132A1E),
        borderRadius: BorderRadius.circular(size * 0.2),
        border: Border.all(
          color: const Color(0xFFD9B44A).withValues(alpha: 0.6),
          width: 1.5,
        ),
      ),
      child: Stack(
        alignment: Alignment.center,
        children: [
          Positioned(
            top: size * 0.14,
            child: Icon(
              Icons.star_rounded,
              size: size * 0.32,
              color: const Color(0xFFD9B44A),
            ),
          ),
          Positioned(
            bottom: size * 0.16,
            child: Icon(
              Icons.menu_book_rounded,
              size: size * 0.42,
              color: Colors.white,
            ),
          ),
        ],
      ),
    );
  }
}
