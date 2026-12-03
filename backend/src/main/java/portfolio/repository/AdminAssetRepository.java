package portfolio.repository;

import java.util.Collection;
import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import portfolio.model.AdminAsset;

public interface AdminAssetRepository extends JpaRepository<AdminAsset, Long> {

    Optional<AdminAsset> findByIdAndAdmin_Id(Long id, Long adminId);

    List<AdminAsset> findByIdInAndAdmin_Id(Collection<Long> ids, Long adminId);

    long countByIdInAndAdmin_Id(Collection<Long> ids, Long adminId);
}
